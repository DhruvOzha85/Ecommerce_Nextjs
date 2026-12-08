import Link from "next/link";
import { notFound } from "next/navigation";
import { updateProductAction } from "@/app/admin/products/actions";
import ProductForm from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/services/product.service";

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id, { noStore: true, includeInactive: true });

  if (!product) {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, String(product.id));

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="rounded-xl border border-stone-200 bg-white p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
              Admin · /admin/products/{product.id}/edit
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
              Edit Product
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Updating product ID{" "}
              <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs">
                {product.id}
              </code>
              .
            </p>
          </div>

          <Link
            href="/admin/products"
            className="text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            &larr; Back to Admin Products
          </Link>
        </div>

        <ProductForm
          mode="edit"
          action={boundUpdateAction}
          defaultValues={{
            name: product.name,
            description: product.description,
            price: typeof product.price === "number" ? product.price : 19.99,
            category: product.category,
            subCategory: product.subcategory ?? "general",
            brand: product.brand ?? "Store Brand",
            stock: product.stock,
            image: product.image || product.images?.[0] || "",
            isActive: product.isActive !== false,
            isFeatured: Boolean(product.isFeatured),
          }}
        />
      </div>
    </div>
  );
}
