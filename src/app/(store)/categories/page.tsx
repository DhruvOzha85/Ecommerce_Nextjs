import Link from "next/link";
import { getCategorySummary } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await getCategorySummary();

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="rounded-xl border border-stone-200 bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
          Category Hierarchy · MongoDB + ISR
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
          All Categories
        </h1>
        <p className="mt-3 max-w-2xl text-stone-600">
          Explore products organized by category from our live catalog.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.category}
              href={`/categories/${encodeURIComponent(cat.category.toLowerCase())}`}
              className="rounded-lg border border-stone-200 p-5 transition-colors hover:border-stone-300 hover:bg-stone-50"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-amber-700">
                {cat.count} Products
              </p>
              <h2 className="mt-1 text-lg font-semibold text-stone-900">
                {cat.category}
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                /categories/{cat.category.toLowerCase()}
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-stone-200 pt-6">
          <Link
            href="/categories/electronics"
            className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            Electronics
          </Link>
          <Link
            href="/categories/electronics/mobile"
            className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            Electronics / Mobile
          </Link>
        </div>
      </div>
    </div>
  );
}
