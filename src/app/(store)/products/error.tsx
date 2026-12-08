"use client";

export default function ProductsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-rose-200 bg-white p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-rose-600">
        Error State
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
        Something went wrong!
      </h2>
      <p className="mt-2 max-w-xl text-sm text-stone-600">
        Unable to load products from the API server right now. Please make sure
        the Express API server is running and try again.
      </p>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-900"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
