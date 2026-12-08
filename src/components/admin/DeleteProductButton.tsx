"use client";

import { useState, useTransition } from "react";
import { deleteProductAction } from "@/app/admin/products/actions";

interface DeleteProductButtonProps {
  productId: string;
  productName: string;
}

export default function DeleteProductButton({
  productId,
  productName,
}: DeleteProductButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleConfirmDelete = () => {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await deleteProductAction(productId);
      if (result && !result.success) {
        setErrorMessage(result.message);
        setConfirming(false);
      }
    });
  };

  return (
    <div className="inline-flex flex-col items-end gap-1">
      {confirming ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleConfirmDelete}
            disabled={isPending}
            aria-label={`Confirm delete ${productName}`}
            className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Deleting..." : "Confirm Delete"}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={isPending}
            className="rounded-md border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setErrorMessage(null);
            setConfirming(true);
          }}
          aria-label={`Delete ${productName}`}
          className="rounded-md border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50"
        >
          Delete
        </button>
      )}

      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
