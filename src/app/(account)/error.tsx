"use client";

export default function AccountError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
      <h2 className="text-xl font-bold text-stone-900">
        Something went wrong loading your account
      </h2>
      <p className="mt-2 text-sm text-stone-600">
        Please try again. If the issue persists, sign in again.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-5 rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900"
      >
        Try Again
      </button>
    </div>
  );
}
