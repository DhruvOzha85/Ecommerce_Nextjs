import Link from "next/link";

export default function TermsPage() {
  const storeName =
    process.env.NEXT_PUBLIC_STORE_NAME || "My E-commerce Store";

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-xl border border-stone-200 bg-white p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Support · /terms
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 max-w-2xl text-stone-600">
            Standard storefront terms for {storeName}. This static route is
            organized inside the{" "}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 text-sm">
              (support)
            </code>{" "}
            route group without affecting the{" "}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 text-sm">
              /terms
            </code>{" "}
            URL.
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-stone-600">
            <section>
              <h2 className="text-base font-semibold text-stone-900">
                1. General Storefront Use
              </h2>
              <p className="mt-1">
                All product previews, pricing, and descriptions displayed on this
                site are for demonstration purposes during storefront setup.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-stone-900">
                2. Orders &amp; Shipping
              </h2>
              <p className="mt-1">
                Standard shipping policies and delivery timelines will apply once
                checkout functionality is enabled in future updates.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-stone-900">
                3. Contact &amp; Support
              </h2>
              <p className="mt-1">
                For questions regarding these terms, please visit our{" "}
                <Link
                  href="/contact"
                  className="font-medium text-amber-700 hover:underline"
                >
                  Contact page
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
    </div>
  );
}
