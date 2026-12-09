"use client";

import { useState } from "react";

interface InteractiveWrapperProps {
  children: React.ReactNode;
}

export default function InteractiveWrapper({
  children,
}: InteractiveWrapperProps) {
  const [highlighted, setHighlighted] = useState(false);

  return (
    <div
      className={`rounded-xl border p-6 transition-colors ${
        highlighted
          ? "border-indigo-500 bg-indigo-50/40"
          : "border-stone-200 bg-stone-50"
      }`}
    >
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-stone-200 pb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Server-Rendered Content inside Client Wrapper
        </span>
        <button
          type="button"
          onClick={() => setHighlighted((prev) => !prev)}
          className="rounded-md border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700 hover:bg-stone-100"
        >
          {highlighted ? "Reset Highlight" : "Highlight Details"}
        </button>
      </div>

      {children}
    </div>
  );
}
