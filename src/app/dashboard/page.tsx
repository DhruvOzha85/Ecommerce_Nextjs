import Link from "next/link";
import { requireUserPage } from "@/lib/auth-helpers";

export default async function DashboardPage() {
  const user = await requireUserPage("/dashboard");

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="rounded-xl border border-stone-200 bg-white p-8">
        <h1 className="text-3xl font-bold text-stone-900">Dashboard</h1>
        <p className="mt-2 text-stone-600">
          Welcome back, {user.name || user.email}.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/orders"
            className="rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900"
          >
            My Orders
          </Link>
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-medium text-indigo-900 hover:bg-teal-100"
            >
              Admin Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
