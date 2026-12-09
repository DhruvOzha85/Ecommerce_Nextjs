import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import { getProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

interface AdminProductsPageProps {
  searchParams: Promise<{
    page?: string | string[];
    search?: string | string[];
    category?: string | string[];
  }>;
}

function formatPrice(price: number | boolean): string {
  if (typeof price === "number") {
    return `$${price.toFixed(2)}`;
  }
  return "Available";
}

function normalize(val: string | string[] | undefined): string {
  if (typeof val === "string") return val.trim();
  if (Array.isArray(val) && val[0]) return val[0].trim();
  return "";
}

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const resolvedParams = await searchParams;
  const page = Number.parseInt(normalize(resolvedParams.page) || "1", 10) || 1;
  const search = normalize(resolvedParams.search);
  const category = normalize(resolvedParams.category);

  const { data: productList, pagination } = await getProducts({
    page,
    limit: 12,
    search: search || undefined,
    category: category || undefined,
    includeInactive: true,
  });

  const buildPageHref = (nextPage: number) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    params.set("page", String(nextPage));
    return `/admin/products?${params.toString()}`;
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Admin Management · /admin/products
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-stone-900">
            Manage Products
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Showing page {pagination.currentPage} of {pagination.totalPages} (
            {pagination.totalProducts} total products).
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-900"
        >
          + Add Product
        </Link>
      </div>

      {/* Search & Category Filter */}
      <form
        method="GET"
        action="/admin/products"
        className="mt-6 flex flex-wrap gap-3"
      >
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="Search product name or brand..."
          className="w-64 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900"
        />
        <input
          type="text"
          name="category"
          defaultValue={category}
          placeholder="Filter by category..."
          className="w-48 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900"
        />
        <button
          type="submit"
          className="rounded-lg bg-indigo-950 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900"
        >
          Filter
        </button>
        {(search || category) && (
          <Link
            href="/admin/products"
            className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            Reset
          </Link>
        )}
      </form>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-xs font-semibold uppercase tracking-wider text-stone-500">
              <th className="py-3 pr-4">Product</th>
              <th className="py-3 pr-4">Category</th>
              <th className="py-3 pr-4">Price</th>
              <th className="py-3 pr-4">Stock</th>
              <th className="py-3 pr-4">Rating</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {productList.map((product) => (
              <tr key={product.id} className="hover:bg-stone-50/70">
                <td className="py-3.5 pr-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded border border-stone-200 bg-stone-100">
                      <ProductImage
                        src={product.image || product.images?.[0] || "/images/logo.png"}
                        alt={product.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <Link
                      href={`/products/${product.id}`}
                      className="font-medium text-stone-900 hover:underline"
                    >
                      {product.name}
                    </Link>
                  </div>
                </td>
                <td className="py-3.5 pr-4 text-stone-600">
                  {product.category}
                </td>
                <td className="py-3.5 pr-4 font-medium text-stone-900">
                  {formatPrice(product.price)}
                </td>
                <td className="py-3.5 pr-4 text-stone-600">{product.stock}</td>
                <td className="py-3.5 pr-4 text-stone-600">
                  ★ {Number(product.rating).toFixed(1)}
                </td>
                <td className="py-3.5 pr-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                      product.isActive !== false
                        ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                        : "bg-stone-100 text-stone-600 ring-stone-200"
                    }`}
                  >
                    {product.isActive !== false ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="py-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                    >
                      Edit
                    </Link>
                    <DeleteProductButton
                      productId={String(product.id)}
                      productName={product.name}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-6">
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
                href={buildPageHref(pagination.currentPage - 1)}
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
                href={buildPageHref(pagination.currentPage + 1)}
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
