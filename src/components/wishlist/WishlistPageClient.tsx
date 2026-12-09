"use client";

import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function WishlistPageClient() {
  const items = useWishlistStore((s) => s.items);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const removeItem = useWishlistStore((s) => s.removeItem);

  if (!hasHydrated) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-8">
        <div className="h-6 w-40 animate-pulse rounded bg-stone-200" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="h-36 animate-pulse rounded-lg bg-stone-100" />
          <div className="h-36 animate-pulse rounded-lg bg-stone-100" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
        <h1 className="text-2xl font-bold text-stone-900">Your Wishlist is Empty</h1>
        <p className="mt-2 text-sm text-stone-600">
          Save products you love and revisit them anytime.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-stone-900">
        My Wishlist ({items.length})
      </h1>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.productId}
            className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-4"
          >
            <div>
              <Link href={`/products/${item.productId}`}>
                <div className="relative h-40 w-full overflow-hidden rounded-lg bg-stone-100">
                  <ProductImage
                    src={item.image || "/images/logo.png"}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
              </Link>
              <p className="mt-3 text-xs font-medium uppercase tracking-wider text-amber-700">
                {item.brand || "Store"} {item.category ? `· ${item.category}` : ""}
              </p>
              <Link
                href={`/products/${item.productId}`}
                className="mt-1 block line-clamp-1 text-base font-semibold text-stone-900 hover:underline"
              >
                {item.name}
              </Link>
              <p className="mt-1 text-sm font-semibold text-stone-900">
                ${Number(item.price).toFixed(2)}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-3">
              <Link
                href={`/products/${item.productId}`}
                className="text-xs font-medium text-amber-700 hover:underline"
              >
                View Product
              </Link>
              <button
                type="button"
                onClick={() => removeItem(item.productId)}
                className="text-xs font-medium text-rose-600 hover:underline"
              >
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
