import { cookies } from "next/headers";
import Link from "next/link";
import { requireUserPage } from "@/lib/auth-helpers";

export default async function AccountPage() {
  const user = await requireUserPage("/account");
  const cookieStore = await cookies();
  const theme = cookieStore.get("theme")?.value ?? "default";
  const renderedAt = new Date().toISOString();

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
        Dynamic Rendering · /account
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
        My Account
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        Signed in as <span className="font-semibold text-stone-900">{user.email}</span>
      </p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
          <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Name
          </dt>
          <dd className="mt-1 text-sm font-semibold text-stone-900">
            {user.name || "Customer"}
          </dd>
        </div>
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
          <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Role
          </dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-stone-900">
            {user.role}
          </dd>
        </div>
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
          <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Theme Cookie / Rendered
          </dt>
          <dd className="mt-1 font-mono text-xs font-semibold text-stone-900">
            {theme} · {renderedAt.slice(0, 19)}Z
          </dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/orders"
          className="rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900"
        >
          View My Orders
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
