import Link from "next/link";
import { createProductAction } from "@/app/admin/products/actions";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="rounded-xl border border-stone-200 bg-white p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
              Admin · /admin/products/new
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
              Add New Product
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Validated with Zod + React Hook Form on the client and re-validated
              inside the Server Action.
            </p>
          </div>

          <Link
            href="/admin/products"
            className="text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            &larr; Back to Admin Products
          </Link>
        </div>

        <ProductForm mode="create" action={createProductAction} />
      </div>
    </div>
  );
}
