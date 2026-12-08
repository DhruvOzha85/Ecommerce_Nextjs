"use server";

import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { registerSchema } from "@/lib/validations/auth";
import UserModel from "@/models/User";

export interface RegisterActionState {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export async function registerUserAction(
  formData: FormData
): Promise<RegisterActionState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await connectToDatabase();
    const email = parsed.data.email.toLowerCase();
    const existing = await UserModel.findOne({ email }).lean();
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: { email: ["This email is already registered."] },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);
    await UserModel.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: "USER",
    });

    return {
      success: true,
      message: "Account created successfully. You can now sign in.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to create account right now. Please try again.",
    };
  }
}
