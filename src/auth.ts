import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { connectToDatabase } from "@/lib/mongodb";
import { loginSchema } from "@/lib/validations/auth";
import UserModel, { type UserRole } from "@/models/User";

const providers = [
  Credentials({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) {
        return null;
      }

      await connectToDatabase();
      const email = parsed.data.email.toLowerCase();
      const user = await UserModel.findOne({ email }).select("+password").lean();

      if (!user || !user.password) {
        return null;
      }

      const passwordMatches = await bcrypt.compare(
        parsed.data.password,
        user.password
      );
      if (!passwordMatches) {
        return null;
      }

      return {
        id: String(user._id),
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: user.role,
      };
    },
  }),
  ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
    ? [
        Google({
          clientId: process.env.AUTH_GOOGLE_ID,
          clientSecret: process.env.AUTH_GOOGLE_SECRET,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email) return false;
        await connectToDatabase();
        const email = user.email.toLowerCase();
        let dbUser = await UserModel.findOne({ email }).lean();
        if (!dbUser) {
          const created = await UserModel.create({
            name: user.name || email.split("@")[0],
            email,
            image: user.image || undefined,
            role: "USER",
          });
          dbUser = created.toObject();
        }
        user.id = String(dbUser._id);
        user.role = dbUser.role;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user.role as UserRole | undefined) ?? "USER";
      } else if ((!token.id || !token.role) && token.email) {
        await connectToDatabase();
        const dbUser = await UserModel.findOne({
          email: token.email.toLowerCase(),
        }).lean();
        if (dbUser) {
          token.id = String(dbUser._id);
          token.role = dbUser.role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? token.sub ?? "");
        session.user.role = (token.role as UserRole | undefined) ?? "USER";
      }
      return session;
    },
  },
});
