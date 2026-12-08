export default function ProductDetailLoading() {
  return (
    <div className="space-y-6 rounded-xl border border-stone-200 bg-white p-8">
      <div className="h-3 w-44 animate-pulse rounded bg-stone-200" />

      <div className="rounded-xl border border-stone-200 bg-stone-50 p-6">
        <div className="grid gap-8 md:grid-cols-[240px_1fr]">
          <div className="h-60 w-full animate-pulse rounded-lg bg-stone-200" />
          <div className="space-y-4">
            <div className="h-3 w-40 animate-pulse rounded bg-stone-200" />
            <div className="h-8 w-64 animate-pulse rounded bg-stone-200" />
            <div className="h-4 w-full animate-pulse rounded bg-stone-200" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-stone-200" />
            <div className="flex gap-4 pt-2">
              <div className="h-8 w-24 animate-pulse rounded bg-stone-200" />
              <div className="h-8 w-28 animate-pulse rounded-full bg-stone-200" />
              <div className="h-8 w-24 animate-pulse rounded-full bg-stone-200" />
            </div>
          </div>
        </div>
      </div>

      <div className="h-24 w-full animate-pulse rounded-xl bg-stone-100" />
    </div>
  );
}
