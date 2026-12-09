import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import { getProducts } from "@/lib/services/product.service";

export const revalidate = 60;

interface CategorySlugPageProps {
  params: Promise<{
    slug: string[];
  }>;
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function CategorySlugPage({
  params,
  searchParams,
}: CategorySlugPageProps) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const category = decodeURIComponent(slug[0] || "");
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;
  const page = Number.parseInt(resolvedSearch.page || "1", 10) || 1;

  const { data: products, pagination } = await getProducts({
    category,
    subCategory,
    page,
    limit: 12,
  });

  const basePath = `/categories/${slug.map((s) => encodeURIComponent(s)).join("/")}`;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="rounded-xl border border-stone-200 bg-white p-8">
        <div className="flex flex-wrap items-center gap-2 text-sm text-stone-500">
          <Link href="/categories" className="hover:text-stone-900">
            Categories
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${encodeURIComponent(category.toLowerCase())}`}
            className="capitalize hover:text-stone-900"
          >
            {category}
          </Link>
          {subCategory && (
            <>
              <span>/</span>
              <span className="font-medium capitalize text-stone-900">
                {subCategory}
              </span>
            </>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-bold capitalize tracking-tight text-stone-900">
          {category}
          {subCategory ? ` — ${subCategory}` : ""}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {pagination.totalProducts} product(s) found.
        </p>

        {products.length === 0 ? (
          <div className="mt-8 rounded-lg border border-stone-200 bg-stone-50 p-8 text-center">
            <p className="text-base font-semibold text-stone-900">
              No products in this category yet
            </p>
            <Link
              href="/products"
              className="mt-4 inline-block rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-5 transition-colors hover:border-stone-300 hover:bg-stone-50"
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
                    {product.brand} · {product.subcategory}
                  </p>
                  <h2 className="mt-1 line-clamp-1 text-base font-semibold text-stone-900">
                    {product.name}
                  </h2>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-sm">
                  <span className="font-semibold text-stone-900">
                    ${Number(product.price).toFixed(2)}
                  </span>
                  <span className="text-xs text-stone-500">
                    ★ {Number(product.rating).toFixed(1)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between border-t border-stone-200 pt-6">
            <p className="text-sm text-stone-600">
              Page {pagination.currentPage} of {pagination.totalPages}
            </p>
            <div className="flex gap-2">
              {pagination.hasPreviousPage && (
                <Link
                  href={`${basePath}?page=${pagination.currentPage - 1}`}
                  className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700"
                >
                  Previous
                </Link>
              )}
              {pagination.hasNextPage && (
                <Link
                  href={`${basePath}?page=${pagination.currentPage + 1}`}
                  className="rounded-lg bg-indigo-950 px-4 py-2 text-sm font-medium text-white"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
