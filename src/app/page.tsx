import Link from "next/link";
import QuickAddButton from "@/components/products/QuickAddButton";
import ProductImage from "@/components/ui/ProductImage";
import { getStorefrontHighlights } from "@/lib/services/product.service";

export const revalidate = 60;

const trustHighlights = [
  {
    title: "Cash on Delivery",
    subtitle: "Pay securely at your doorstep",
  },
  {
    title: "Free Shipping $75+",
    subtitle: "Fast, reliable nationwide delivery",
  },
  {
    title: "7-Day Easy Returns",
    subtitle: "Hassle-free return requests",
  },
  {
    title: "Verified Reviews",
    subtitle: "100% real delivered-order feedback",
  },
];

export default async function Home() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "Kanso Market";

  const { featured, newArrivals, categories } = await getStorefrontHighlights();

  return (
    <div>
      {/* Editorial Deep Indigo Hero with Subtle Decorations & Animations */}
      <section className="relative overflow-hidden bg-indigo-950 text-white">
        <div
          aria-hidden="true"
          className="bg-dot-pattern pointer-events-none absolute inset-0 opacity-40"
        />
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -top-24 right-10 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -bottom-28 left-12 h-80 w-80 rounded-full bg-indigo-400/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32">
          <div className="max-w-3xl">
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-700/70 bg-indigo-900/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-300 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Curated Essentials · Free Shipping $75+
            </span>

            <h1 className="animate-fade-up font-display mt-6 text-5xl font-bold tracking-tight sm:text-6xl">
              {storeName}
            </h1>

            <p className="animate-fade-up-delay mt-6 max-w-2xl text-lg leading-relaxed text-indigo-100/90 sm:text-xl">
              Thoughtfully designed goods for everyday living. Enjoy verified
              quality, Cash on Delivery checkout, and effortless 7-day returns.
            </p>

            <div className="animate-fade-up-delay mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/products"
                className="rounded-full bg-amber-500 px-7 py-3.5 text-base font-semibold text-indigo-950 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-400"
              >
                Shop Collection
              </Link>
              <Link
                href="/categories"
                className="rounded-full border border-indigo-400/40 bg-indigo-900/30 px-7 py-3.5 text-base font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-900/70"
              >
                Browse Categories
              </Link>
              <span className="text-sm font-medium text-indigo-200">
                Use code{" "}
                <code className="rounded-md bg-indigo-900/90 px-2 py-1 font-mono text-xs font-semibold text-amber-300 ring-1 ring-indigo-700">
                  WELCOME10
                </code>{" "}
                for 10% off
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition Strip */}
      <section className="border-b border-stone-200/80 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-6 py-6 sm:grid-cols-4">
          {trustHighlights.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-stone-50"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-900 ring-1 ring-indigo-200"
              >
                ✓
              </span>
              <div>
                <p className="text-sm font-semibold text-stone-900">
                  {item.title}
                </p>
                <p className="text-xs text-stone-500">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Strip */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pt-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
                Collections
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/categories"
              className="text-sm font-semibold text-indigo-800 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.category}
                href={`/categories/${encodeURIComponent(cat.category.toLowerCase())}`}
                className="group rounded-2xl border border-stone-200 bg-white p-4 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md"
              >
                <p className="truncate text-base font-semibold text-stone-900 transition-colors group-hover:text-indigo-900">
                  {cat.category}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  {cat.count} products
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
              Handpicked
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold tracking-tight text-stone-900">
              Featured Products
            </h2>
            <p className="mt-1.5 text-base text-stone-600">
              Top-rated picks from our catalog.
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-indigo-800 hover:underline"
          >
            Browse all products →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((item) => {
            const img = item.image || item.images?.[0] || "/images/logo.png";
            return (
              <div
                key={item.id}
                className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
              >
                <Link href={`/products/${item.id}`} className="block">
                  <div className="relative h-52 w-full overflow-hidden rounded-xl bg-stone-100">
                    <ProductImage
                      src={img}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-amber-700">
                    {item.brand} · {item.category}
                  </p>
                  <h3 className="mt-1 line-clamp-1 text-lg font-bold text-stone-900 transition-colors group-hover:text-indigo-900">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </Link>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3.5">
                  <div>
                    <span className="text-lg font-bold text-indigo-950">
                      ${Number(item.price).toFixed(2)}
                    </span>
                    <span className="ml-2 text-xs font-medium text-stone-500">
                      ★ {Number(item.rating).toFixed(1)}
                    </span>
                  </div>
                  <QuickAddButton
                    productId={String(item.id)}
                    name={item.name}
                    price={Number(item.price)}
                    image={img}
                    stock={item.stock}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
                Just Dropped
              </p>
              <h2 className="font-display mt-1 text-3xl font-bold tracking-tight text-stone-900">
                New Arrivals
              </h2>
              <p className="mt-1.5 text-base text-stone-600">
                Recently added to the store.
              </p>
            </div>
            <Link
              href="/products?sort=newest"
              className="text-sm font-semibold text-indigo-800 hover:underline"
            >
              See latest →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {newArrivals.map((item) => {
              const img = item.image || item.images?.[0] || "/images/logo.png";
              return (
                <div
                  key={item.id}
                  className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
                >
                  <Link href={`/products/${item.id}`} className="block">
                    <div className="relative h-52 w-full overflow-hidden rounded-xl bg-stone-100">
                      <ProductImage
                        src={img}
                        alt={item.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-amber-700">
                      {item.category}
                    </p>
                    <h3 className="mt-1 line-clamp-1 text-lg font-bold text-stone-900 transition-colors group-hover:text-indigo-900">
                      {item.name}
                    </h3>
                  </Link>
                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3.5">
                    <span className="text-lg font-bold text-indigo-950">
                      ${Number(item.price).toFixed(2)}
                    </span>
                    <QuickAddButton
                      productId={String(item.id)}
                      name={item.name}
                      price={Number(item.price)}
                      image={img}
                      stock={item.stock}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
