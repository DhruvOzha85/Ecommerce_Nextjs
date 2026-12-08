export default function ProductsLoading() {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-8">
      <div className="h-3 w-36 animate-pulse rounded bg-stone-200" />
      <div className="mt-3 h-8 w-48 animate-pulse rounded bg-stone-200" />
      <div className="mt-3 h-4 w-72 animate-pulse rounded bg-stone-200" />

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="rounded-lg border border-stone-200 bg-white p-5"
          >
            <div className="h-44 w-full animate-pulse rounded-lg bg-stone-200" />
            <div className="mt-4 h-3 w-28 animate-pulse rounded bg-stone-200" />
            <div className="mt-2 h-5 w-44 animate-pulse rounded bg-stone-200" />
            <div className="mt-2 h-3 w-full animate-pulse rounded bg-stone-200" />
            <div className="mt-4 flex justify-between border-t border-stone-100 pt-3">
              <div className="h-4 w-16 animate-pulse rounded bg-stone-200" />
              <div className="h-4 w-20 animate-pulse rounded bg-stone-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
