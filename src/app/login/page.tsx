import { redirect } from "next/navigation";
import LoginForm from "@/components/auth/LoginForm";
import { getSessionUser } from "@/lib/auth-helpers";

interface LoginPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
    registered?: string;
  }>;
}

function safeCallbackUrl(raw?: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.callbackUrl);

  const user = await getSessionUser();
  if (user) {
    redirect(callbackUrl);
  }

  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="mx-auto max-w-md rounded-xl border border-stone-200 bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
          Account Access
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
          Sign In
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Sign in to manage your orders, checkout, and saved cart.
        </p>

        <div className="mt-6">
          <LoginForm
            callbackUrl={callbackUrl}
            googleEnabled={googleEnabled}
            registered={params.registered === "1"}
          />
        </div>
      </div>
    </div>
  );
}
