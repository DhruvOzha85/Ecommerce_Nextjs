import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";

const adminNavItems = [
  { label: "Dashboard", href: "/admin" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Products", href: "/admin/products" },
  { label: "Users & Reviews", href: "/admin/users" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20">
        <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-700">
            403 · Access Denied
          </p>
          <h1 className="mt-2 text-2xl font-bold text-stone-900">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Your account ({user.email}) does not have administrator privileges.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-stone-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 lg:flex-row">
        {/* Visually distinct deep indigo Admin Sidebar */}
        <aside
          aria-label="Admin navigation"
          className="w-full shrink-0 rounded-2xl bg-indigo-950 p-6 text-indigo-100 shadow-sm lg:w-64"
        >
          <div className="border-b border-indigo-800/80 pb-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Admin Console
            </p>
            <p className="mt-1 truncate text-sm font-medium text-white">
              {user.name || user.email}
            </p>
          </div>

          <nav className="mt-5 flex flex-col gap-1.5">
            {adminNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-indigo-100 transition-colors hover:bg-indigo-900 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-6 border-t border-indigo-800/80 pt-4">
            <Link
              href="/"
              className="block rounded-xl px-3.5 py-2 text-xs font-medium text-indigo-300 hover:bg-indigo-900 hover:text-white"
            >
              ← Back to Storefront
            </Link>
          </div>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
