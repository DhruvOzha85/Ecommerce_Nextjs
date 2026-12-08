import Link from "next/link";
import { requireUserPage } from "@/lib/auth-helpers";

const accountLinks = [
  { label: "Profile", href: "/account" },
  { label: "My Orders", href: "/orders" },
  { label: "Wishlist", href: "/wishlist" },
];

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUserPage();

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside
          aria-label="Account navigation"
          className="w-full shrink-0 rounded-xl border border-stone-200 bg-white p-6 lg:w-60"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Account
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-stone-900">
            {user.name || user.email}
          </p>
          <nav className="mt-5 flex flex-col gap-1.5">
            {accountLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-900"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>

        <section className="min-w-0 flex-1">{children}</section>
      </div>
    </div>
  );
}
