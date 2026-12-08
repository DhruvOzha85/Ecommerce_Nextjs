"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminDeleteReviewAction } from "@/actions/review.actions";

export default function AdminDeleteReviewButton({
  reviewId,
}: {
  reviewId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!window.confirm("Remove this customer review?")) return;
    startTransition(async () => {
      await adminDeleteReviewAction(reviewId);
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleDelete}
      className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
    >
      {isPending ? "Removing..." : "Remove"}
    </button>
  );
}
