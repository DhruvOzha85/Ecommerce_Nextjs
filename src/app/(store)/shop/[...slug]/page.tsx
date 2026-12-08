import Link from "next/link";

interface ShopCatchAllPageProps {
  params: Promise<{
    slug: string[];
  }>;
}

export default async function ShopCatchAllPage({
  params,
}: ShopCatchAllPageProps) {
  const { slug } = await params;
  const fullPath = `/shop/${slug.join("/")}`;

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-xl border border-stone-200 bg-white p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Catch-All Route · /shop/[...slug]
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
            Shop Category Path
          </h1>
          <p className="mt-3 max-w-2xl text-stone-600">
            This catch-all route matches one or more URL segments under{" "}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 text-sm">
              /shop
            </code>{" "}
            and captures them as an ordered array.
          </p>

          <div className="mt-8 space-y-6 rounded-lg border border-stone-200 bg-stone-50 p-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Complete Category Path
              </p>
              <p className="mt-1 font-mono text-lg font-semibold text-stone-900">
                {fullPath}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Matched Segments ({slug.length})
              </p>
              <ol className="mt-3 flex flex-wrap gap-2">
                {slug.map((segment, index) => (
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
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href="/shop/electronics"
              className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              /shop/electronics
            </Link>
            <Link
              href="/shop/electronics/mobile"
              className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              /shop/electronics/mobile
            </Link>
            <Link
              href="/shop/electronics/mobile/android"
              className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              /shop/electronics/mobile/android
            </Link>
          </div>
        </div>
    </div>
  );
}
