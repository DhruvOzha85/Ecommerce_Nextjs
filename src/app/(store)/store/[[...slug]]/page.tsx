import Link from "next/link";

interface StoreOptionalCatchAllPageProps {
  params: Promise<{
    slug?: string[];
  }>;
}

export default async function StoreOptionalCatchAllPage({
  params,
}: StoreOptionalCatchAllPageProps) {
  const { slug } = await params;
  const segments = slug ?? [];
  const isBaseRoute = segments.length === 0;
  const fullPath = isBaseRoute ? "/store" : `/store/${segments.join("/")}`;

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-xl border border-stone-200 bg-white p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Optional Catch-All Route · /store/[[...slug]]
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
            {isBaseRoute ? "Storefront Home" : "Storefront Section"}
          </h1>
          <p className="mt-3 max-w-2xl text-stone-600">
            {isBaseRoute
              ? "You are on the base /store route. Because [[...slug]] is an optional catch-all route, it handles /store directly without needing a separate page.tsx."
              : "You are on a nested store route. The optional catch-all route captured the additional URL segments below."}
          </p>

          <div className="mt-8 space-y-6 rounded-lg border border-stone-200 bg-stone-50 p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-stone-200 bg-white p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Route Mode
                </p>
                <p className="mt-1 text-base font-semibold text-stone-900">
                  {isBaseRoute
                    ? "Base Route (No extra segments)"
                    : "Nested Route"}
                </p>
              </div>
              <div className="rounded-lg border border-stone-200 bg-white p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Resolved Path
                </p>
                <p className="mt-1 font-mono text-base font-semibold text-stone-900">
                  {fullPath}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Received Segments
              </p>
              {isBaseRoute ? (
                <p className="mt-2 text-sm text-stone-600">
                  No additional URL segments provided (<code>slug</code> is
                  undefined).
                </p>
              ) : (
                <ol className="mt-3 flex flex-wrap gap-2">
                  {segments.map((segment, index) => (
                    <li
                      key={`${segment}-${index}`}
                      className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-sm"
                    >
                      <span className="mr-2 text-xs text-stone-400">
                        #{index + 1}
                      </span>
                      <span className="font-mono font-medium text-stone-900">
                        {segment}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href="/store"
              className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              /store (base)
            </Link>
            <Link
              href="/store/electronics"
              className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              /store/electronics
            </Link>
            <Link
              href="/store/electronics/mobile"
              className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              /store/electronics/mobile
            </Link>
          </div>
        </div>
    </div>
  );
}
