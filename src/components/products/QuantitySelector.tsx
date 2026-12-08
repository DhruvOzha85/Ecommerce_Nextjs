"use client";

import { useState } from "react";

interface QuantitySelectorProps {
  quantity?: number;
  max?: number;
  onChange?: (nextQuantity: number) => void;
}

export default function QuantitySelector({
  quantity: controlledQty,
  max = 99,
  onChange,
}: QuantitySelectorProps) {
  const [internalQty, setInternalQty] = useState<number>(1);
  const quantity = controlledQty ?? internalQty;

  const updateQty = (next: number) => {
    const clamped = Math.max(1, Math.min(max, next));
    if (controlledQty === undefined) {
      setInternalQty(clamped);
    }
    onChange?.(clamped);
  };

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wider text-stone-700">
        Quantity
      </span>
      <div className="inline-flex items-center rounded-lg border border-stone-200 bg-white">
        <button
          type="button"
          onClick={() => updateQty(quantity - 1)}
          disabled={quantity <= 1}
          aria-label="Decrease quantity"
          className="px-3.5 py-2 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          -
        </button>
        <span
          aria-live="polite"
          className="min-w-10 border-x border-stone-200 px-3 py-2 text-center font-mono text-sm font-semibold text-stone-900"
        >
          {quantity}
        </span>
        <button
          type="button"
          onClick={() => updateQty(quantity + 1)}
          disabled={quantity >= max}
          aria-label="Increase quantity"
          className="px-3.5 py-2 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}
