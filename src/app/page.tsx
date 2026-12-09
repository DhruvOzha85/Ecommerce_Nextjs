import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import QuickAddButton from "@/components/products/QuickAddButton";
import { getStorefrontHighlights } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function Home() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "Kanso Market";

  const { featured, newArrivals, categories } = await getStorefrontHighlights();

  return (
    <div>
      {/* Editorial Deep Indigo Hero */}
      <section className="bg-indigo-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-indigo-700/60 bg-indigo-900/60 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
              Curated Essentials · Free Shipping $75+
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
              {storeName}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-indigo-100/90">
              Thoughtfully designed goods for everyday living. Enjoy verified
              quality, Cash on Delivery checkout, and effortless 7-day returns.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/products"
                className="rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-indigo-950 shadow-sm transition-colors hover:bg-amber-400"
              >
                Shop Collection
              </Link>
              <Link
                href="/categories"
                className="rounded-full border border-indigo-400/40 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-900"
              >
                Browse Categories
              </Link>
              <span className="text-xs font-medium text-indigo-200">
                Use code <code className="rounded bg-indigo-900 px-1.5 py-0.5 text-amber-300">WELCOME10</code> for 10% off
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pt-14">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-stone-900">
              Shop by Category
            </h2>
            <Link
              href="/categories"
              className="text-sm font-semibold text-indigo-700 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.category}
                href={`/categories/${encodeURIComponent(cat.category.toLowerCase())}`}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300"
              >
                <p className="truncate text-sm font-semibold text-stone-900">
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
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-stone-900">
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Top-rated picks from our catalog.
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-indigo-700 hover:underline"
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
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-200 hover:shadow-sm"
              >
                <Link href={`/products/${item.id}`} className="block">
                  <div className="relative h-48 w-full overflow-hidden rounded-xl bg-stone-100">
                    <ProductImage
                      src={img}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-amber-700">
                    {item.brand} · {item.category}
                  </p>
                  <h3 className="mt-1 line-clamp-1 text-lg font-semibold text-stone-900">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </Link>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <div>
                    <span className="text-base font-bold text-indigo-950">
                      ${Number(item.price).toFixed(2)}
                    </span>
                    <span className="ml-2 text-xs text-stone-500">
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
        <section className="mx-auto max-w-6xl px-6 pb-16">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                New Arrivals
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Recently added to the store.
              </p>
            </div>
            <Link
              href="/products?sort=newest"
              className="text-sm font-semibold text-indigo-700 hover:underline"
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
                  className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-200 hover:shadow-sm"
                >
                  <Link href={`/products/${item.id}`} className="block">
                    <div className="relative h-48 w-full overflow-hidden rounded-xl bg-stone-100">
                      <ProductImage
                        src={img}
                        alt={item.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-amber-700">
                      {item.category}
                    </p>
                    <h3 className="mt-1 line-clamp-1 text-lg font-semibold text-stone-900">
                      {item.name}
                    </h3>
                  </Link>
                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                    <span className="text-base font-bold text-indigo-950">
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
