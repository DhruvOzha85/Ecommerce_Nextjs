import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
        404 · Product Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
        Product Does Not Exist
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-600">
        The requested product could not be found in our catalog. It may have
        been removed or the product ID in the URL may be invalid.
      </p>

      <div className="mt-6">
        <Link
          href="/products"
          className="inline-block rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900"
        >
          Back to Products
        </Link>
      </div>
    </div>
  );
}
