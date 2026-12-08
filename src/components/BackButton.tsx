"use client";

import { useRouter } from "next/navigation";

export default function BackButton({ label = "Go Back" }: { label?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-stone-900"
    >
      {label}
    </button>
  );
}
