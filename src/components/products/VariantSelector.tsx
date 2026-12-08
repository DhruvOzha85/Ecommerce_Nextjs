"use client";

import { useState } from "react";
import type { ProductVariant } from "@/types/product";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariantId?: string;
  onSelect?: (variant: ProductVariant) => void;
}

export default function VariantSelector({
  variants,
  selectedVariantId: controlledId,
  onSelect,
}: VariantSelectorProps) {
  const [internalId, setInternalId] = useState<string>(variants[0]?.id ?? "");
  const selectedVariantId = controlledId ?? internalId;

  const selectedVariant = variants.find(
    (variant) => variant.id === selectedVariantId
  );

  if (variants.length === 0) {
    return null;
  }

  const handleSelect = (variant: ProductVariant) => {
    if (controlledId === undefined) {
      setInternalId(variant.id);
    }
    onSelect?.(variant);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-stone-700">
          Select Variant
        </span>
        {selectedVariant && (
          <span className="text-sm font-medium text-amber-700">
            Selected: {selectedVariant.label}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5">
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariantId;
          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => handleSelect(variant)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? "border-indigo-950 bg-indigo-950 text-white"
                  : "border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50"
              }`}
            >
              {variant.label}
              {!variant.inStock && (
                <span className="ml-1.5 text-xs opacity-75">(Out of stock)</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
