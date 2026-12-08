import { redirect } from "next/navigation";
import RegisterForm from "@/components/auth/RegisterForm";
import { getSessionUser } from "@/lib/auth-helpers";

interface RegisterPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}

function safeCallbackUrl(raw?: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.callbackUrl);

  const user = await getSessionUser();
  if (user) {
    redirect(callbackUrl);
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="mx-auto max-w-md rounded-xl border border-stone-200 bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
          New Customer
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
          Create Account
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Register to place orders, track deliveries, and leave verified reviews.
        </p>

        <div className="mt-6">
          <RegisterForm callbackUrl={callbackUrl} />
        </div>
      </div>
    </div>
  );
}
