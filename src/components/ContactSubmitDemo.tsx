"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ContactSubmitDemo() {
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitMessage = () => {
    setSubmitted(true);
    setTimeout(() => {
      router.push("/");
    }, 1000);
  };

  return (
    <div className="mt-8 rounded-lg border border-stone-200 bg-stone-50 p-6">
      <h2 className="text-base font-semibold text-stone-900">
        Send Us a Message
      </h2>
      <p className="mt-1 text-sm text-stone-600">
        Click the button below to simulate submitting a message and redirecting
        back to the homepage via{" "}
        <code className="rounded bg-stone-200/70 px-1.5 py-0.5 text-xs">
          router.push(&quot;/&quot;)
        </code>
        .
      </p>

      {submitted && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-900"
        >
          Message submitted successfully! Redirecting to the homepage...
        </div>
      )}

      <div className="mt-5">
        <button
          type="button"
          onClick={handleSubmitMessage}
          disabled={submitted}
          className="rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitted ? "Redirecting..." : "Submit Message"}
        </button>
      </div>
    </div>
  );
}
