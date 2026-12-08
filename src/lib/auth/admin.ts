import { requireAdminAuth } from "@/lib/auth-helpers";

export interface AdminAuthResult {
  authorized: boolean;
  status?: 401 | 403;
  message?: string;
  userId?: string;
}

/**
 * Server-only authorization check for admin mutations using Auth.js session.
 */
export async function requireAdmin(): Promise<AdminAuthResult> {
  const result = await requireAdminAuth();
  if (!result.authorized) {
    return {
      authorized: false,
      status: result.status,
      message: result.message,
    };
  }

  return {
    authorized: true,
    userId: result.user.id,
  };
}
