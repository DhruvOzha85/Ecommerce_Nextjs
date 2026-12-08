import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { UserRole } from "@/models/User";

export interface AuthenticatedSessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
}

export async function getSessionUser(): Promise<AuthenticatedSessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: session.user.role ?? "USER",
  };
}

/**
 * Use in Server Components / Layouts to require an authenticated user.
 */
export async function requireUserPage(callbackUrl?: string): Promise<AuthenticatedSessionUser> {
  const user = await getSessionUser();
  if (!user) {
    const target = callbackUrl
      ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "/login";
    redirect(target);
  }
  return user;
}

/**
 * Use in API Route Handlers and Server Actions to verify authentication.
 */
export async function requireAuth(): Promise<
  | { authorized: true; user: AuthenticatedSessionUser }
  | { authorized: false; status: 401; message: string }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      authorized: false,
      status: 401,
      message: "Authentication required.",
    };
  }
  return { authorized: true, user };
}

/**
 * Use in API Route Handlers and Server Actions to verify ADMIN role.
 */
export async function requireAdminAuth(): Promise<
  | { authorized: true; user: AuthenticatedSessionUser }
  | { authorized: false; status: 401 | 403; message: string }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      authorized: false,
      status: 401,
      message: "Authentication required.",
    };
  }
  if (user.role !== "ADMIN") {
    return {
      authorized: false,
      status: 403,
      message: "Forbidden: administrator privileges are required.",
    };
  }
  return { authorized: true, user };
}
