export default function AdminLoading() {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-8">
      <div className="h-7 w-56 animate-pulse rounded bg-stone-200" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-lg bg-stone-100" />
        <div className="h-24 animate-pulse rounded-lg bg-stone-100" />
        <div className="h-24 animate-pulse rounded-lg bg-stone-100" />
      </div>
    </div>
  );
}
