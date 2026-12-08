import type { Product } from "@/types/product";

interface ProductExtraInfoProps {
  product: Product;
}

export default async function ProductExtraInfo({
  product,
}: ProductExtraInfoProps) {
  // Development-only delay to demonstrate Suspense fallback behavior
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50 p-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
        Additional Product Information · Suspense Section
      </p>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Subcategory
          </dt>
          <dd className="mt-1 text-sm font-semibold capitalize text-stone-900">
            {product.subcategory || "General"}
          </dd>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Customer Reviews
          </dt>
          <dd className="mt-1 text-sm font-semibold text-stone-900">
            {product.reviewCount ?? 0} verified reviews
          </dd>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Availability Status
          </dt>
          <dd className="mt-1 text-sm font-semibold text-stone-900">
            {product.stock > 0 ? `${product.stock} units ready to ship` : "Out of stock"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
