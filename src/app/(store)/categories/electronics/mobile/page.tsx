import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import { getProducts } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function ElectronicsMobileCategoryPage() {
  const { data: products, pagination } = await getProducts({
    category: "electronics",
    subCategory: "mobile",
    limit: 12,
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="rounded-xl border border-stone-200 bg-white p-8">
        <div className="flex flex-wrap items-center gap-2 text-sm text-stone-500">
          <Link href="/categories" className="hover:text-stone-900">
            Categories
          </Link>
          <span>/</span>
          <Link href="/categories/electronics" className="hover:text-stone-900">
            Electronics
          </Link>
          <span>/</span>
          <span className="font-medium text-stone-900">Mobile</span>
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-amber-700">
          Category Hierarchy · Level 3
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
          Mobile Devices
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Showing {products.length} of {pagination.totalProducts} mobile products.
        </p>

        {products.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="flex flex-col justify-between rounded-lg border border-stone-200 p-5 hover:bg-stone-50"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden rounded-lg bg-stone-100">
                    <ProductImage
                      src={product.image || product.images?.[0] || "/images/logo.png"}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-4 text-xs font-medium uppercase tracking-wider text-amber-700">
                    {product.brand}
                  </p>
                  <h2 className="mt-1 line-clamp-1 text-base font-semibold text-stone-900">
                    {product.name}
                  </h2>
                </div>
                <p className="mt-3 text-sm font-semibold text-stone-900">
                  ${Number(product.price).toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-6 text-sm text-stone-500">
            No mobile products currently listed.
          </p>
        )}
      </div>
    </div>
  );
}
