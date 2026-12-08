import Link from "next/link";
import ContactSubmitDemo from "@/components/ContactSubmitDemo";

export default function ContactPage() {
  const storeName =
    process.env.NEXT_PUBLIC_STORE_NAME || "My E-commerce Store";

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-xl border border-stone-200 bg-white p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Support · /contact
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
            Contact {storeName}
          </h1>
          <p className="mt-3 max-w-2xl text-stone-600">
            Have a question about an order or our upcoming collection? Reach out
            to our support team or test the simulated message submission below.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-stone-200 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Support Email
              </p>
              <p className="mt-1 text-sm font-semibold text-stone-900">
                support@example-store.com
              </p>
            </div>
            <div className="rounded-lg border border-stone-200 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Support Hours
              </p>
              <p className="mt-1 text-sm font-semibold text-stone-900">
                Monday – Friday, 9:00 AM – 6:00 PM
              </p>
            </div>
          </div>

          <ContactSubmitDemo />

          <div className="mt-6 text-sm text-stone-500">
            Looking for store policies?{" "}
            <Link href="/terms" className="font-medium text-amber-700 hover:underline">
              Read Terms &amp; Conditions
            </Link>
          </div>
        </div>
    </div>
  );
}
