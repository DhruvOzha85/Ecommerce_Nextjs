import Link from "next/link";
import ProductFilters from "@/components/products/ProductFilters";
import { getProducts } from "@/lib/services/product.service";

export const revalidate = 60;

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string | string[];
    subCategory?: string | string[];
    brand?: string | string[];
    search?: string | string[];
    sort?: string | string[];
    minPrice?: string | string[];
    maxPrice?: string | string[];
    page?: string | string[];
    limit?: string | string[];
  }>;
}

function normalizeParam(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }
  if (Array.isArray(value) && value.length > 0 && value[0]) {
    return value[0].trim();
  }
  return undefined;
}

function buildPageHref(
  pageNumber: number,
  filters: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) {
    if (v) params.set(k, v);
  }
  params.set("page", String(pageNumber));
  return `/products?${params.toString()}`;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const resolvedParams = await searchParams;
  const category = normalizeParam(resolvedParams.category);
  const subCategory = normalizeParam(resolvedParams.subCategory);
  const brand = normalizeParam(resolvedParams.brand);
  const search = normalizeParam(resolvedParams.search);
  const rawSort = normalizeParam(resolvedParams.sort);
  const rawMinPrice = normalizeParam(resolvedParams.minPrice);
  const rawMaxPrice = normalizeParam(resolvedParams.maxPrice);
  const rawPage = normalizeParam(resolvedParams.page);
  const rawLimit = normalizeParam(resolvedParams.limit);

  const sort =
    rawSort === "price_asc" ||
    rawSort === "price_desc" ||
    rawSort === "rating" ||
    rawSort === "newest"
      ? rawSort
      : "newest";

  const minPrice =
    rawMinPrice !== undefined && Number.isFinite(Number(rawMinPrice))
      ? Number(rawMinPrice)
      : undefined;
  const maxPrice =
    rawMaxPrice !== undefined && Number.isFinite(Number(rawMaxPrice))
      ? Number(rawMaxPrice)
      : undefined;

  const page = rawPage ? Number.parseInt(rawPage, 10) || 1 : 1;
  const limit = rawLimit ? Number.parseInt(rawLimit, 10) || 12 : 12;

  const { data: productList, pagination } = await getProducts({
    category,
    subCategory,
    brand,
    search,
    sort,
    minPrice,
    maxPrice,
    page,
    limit,
  });

  const activeFilters = {
    category,
    subCategory,
    brand,
    search,
    sort: sort !== "newest" ? sort : undefined,
    minPrice: rawMinPrice,
    maxPrice: rawMaxPrice,
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Store Catalog · MongoDB + ISR (60s)
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
            Products
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Showing {productList.length} of {pagination.totalProducts} products
            {category ? ` in "${category}"` : ""}
            {subCategory ? ` / "${subCategory}"` : ""}
            {brand ? ` by "${brand}"` : ""}
            {search ? ` matching "${search}"` : ""}.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/products"
            className="rounded-md border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
          >
            All Products
          </Link>
          <Link
            href="/products?category=electronics"
            className="rounded-md border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
          >
            Electronics
          </Link>
          <Link
            href="/products?sort=rating"
            className="rounded-md border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
          >
            Top Rated
          </Link>
        </div>
      </div>

      <ProductFilters
        initialProducts={productList}
        initialSearch={search}
        initialSort={sort}
        initialCategory={category}
        initialSubCategory={subCategory}
        initialBrand={brand}
        initialMinPrice={rawMinPrice}
        initialMaxPrice={rawMaxPrice}
      />

      {/* Server-Side Pagination */}
      {pagination.totalPages > 0 && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-6">
          <p className="text-sm text-stone-600">
            Page{" "}
            <span className="font-semibold text-stone-900">
              {pagination.currentPage}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-stone-900">
              {pagination.totalPages}
            </span>{" "}
            ({pagination.totalProducts} total)
          </p>

          <div className="flex items-center gap-2">
            {pagination.hasPreviousPage ? (
              <Link
                href={buildPageHref(pagination.currentPage - 1, activeFilters)}
                className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                Previous
              </Link>
            ) : (
              <span className="rounded-lg border border-stone-100 bg-stone-50 px-4 py-2 text-sm font-medium text-stone-400">
                Previous
              </span>
            )}

            {pagination.hasNextPage ? (
              <Link
                href={buildPageHref(pagination.currentPage + 1, activeFilters)}
                className="rounded-lg bg-indigo-950 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900"
              >
                Next
              </Link>
            ) : (
              <span className="rounded-lg border border-stone-100 bg-stone-50 px-4 py-2 text-sm font-medium text-stone-400">
                Next
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
