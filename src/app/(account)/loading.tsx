export default function AccountLoading() {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-8">
      <div className="h-6 w-48 animate-pulse rounded bg-stone-200" />
      <div className="mt-6 space-y-4">
        <div className="h-20 animate-pulse rounded-lg bg-stone-100" />
        <div className="h-20 animate-pulse rounded-lg bg-stone-100" />
      </div>
    </div>
  );
}
