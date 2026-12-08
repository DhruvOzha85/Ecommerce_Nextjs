import Link from "next/link";

const footerLinks = [
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms", href: "/terms" },
];

export default function Footer() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "Kanso Market";

  return (
    <footer className="border-t border-stone-200 bg-stone-100/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-bold tracking-tight text-indigo-950">
            {storeName}
          </p>
          <p className="mt-1 max-w-sm text-sm text-stone-600">
            Curated everyday essentials with Cash on Delivery and verified
            customer reviews.
          </p>
          <p className="mt-3 text-xs text-stone-500">
            &copy; {new Date().getFullYear()} {storeName}. All rights reserved.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-6">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-stone-600 transition-colors hover:text-indigo-950"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
