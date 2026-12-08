"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  addReviewAction,
  deleteReviewAction,
  updateReviewAction,
} from "@/actions/review.actions";
import type { SerializedReview } from "@/lib/services/review.service";

interface ProductReviewsSectionProps {
  productId: string;
  reviews: SerializedReview[];
  averageRating: number;
  totalReviews: number;
  currentUserId: string | null;
  canReview: boolean;
}

export default function ProductReviewsSection({
  productId,
  reviews,
  averageRating,
  totalReviews,
  currentUserId,
  canReview,
}: ProductReviewsSectionProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState<number>(5);
  const [editComment, setEditComment] = useState<string>("");

  const userAlreadyReviewed = Boolean(
    currentUserId && reviews.some((r) => r.userId === currentUserId)
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const fd = new FormData();
    fd.set("rating", String(rating));
    fd.set("comment", comment);

    startTransition(async () => {
      const res = await addReviewAction(productId, fd);
      if (!res.success) {
        setFeedback({ type: "error", text: res.message });
        return;
      }
      setComment("");
      setRating(5);
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    });
  };

  const handleUpdate = (reviewId: string, e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const fd = new FormData();
    fd.set("rating", String(editRating));
    fd.set("comment", editComment);

    startTransition(async () => {
      const res = await updateReviewAction(reviewId, fd);
      if (!res.success) {
        setFeedback({ type: "error", text: res.message });
        return;
      }
      setEditingId(null);
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    });
  };

  const handleDelete = (reviewId: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteReviewAction(reviewId);
      if (!res.success) {
        setFeedback({ type: "error", text: res.message });
        return;
      }
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    });
  };

  return (
    <section
      aria-labelledby="reviews-heading"
      className="space-y-6 border-t border-stone-200 pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="reviews-heading" className="text-xl font-bold text-stone-900">
            Customer Reviews ({totalReviews})
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            {totalReviews > 0
              ? `Average rating: ${averageRating.toFixed(1)} / 5.0`
              : "No reviews yet."}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-indigo-200 bg-indigo-50 text-indigo-900"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Review Form for Eligible Verified Buyers */}
      {!currentUserId ? (
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm text-stone-600">
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}
            className="font-medium text-amber-700 hover:underline"
          >
            Sign in
          </Link>{" "}
          to review products you have purchased and received.
        </div>
      ) : canReview && !userAlreadyReviewed ? (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-stone-200 bg-stone-50 p-5"
        >
          <h3 className="text-sm font-semibold text-stone-900">
            Write a Verified Review
          </h3>

          <div>
            <label
              htmlFor="review-rating"
              className="block text-xs font-medium text-stone-700"
            >
              Rating
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="mt-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900"
            >
              {[5, 4, 3, 2, 1].map((val) => (
                <option key={val} value={val}>
                  {val} Star{val > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="block text-xs font-medium text-stone-700"
            >
              Comment
            </label>
            <textarea
              id="review-comment"
              rows={3}
              required
              minLength={3}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this product..."
              className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-indigo-950 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-900 disabled:opacity-60"
          >
            {isPending ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      ) : !userAlreadyReviewed ? (
        <p className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm text-stone-600">
          Reviews are available after your order for this product is delivered.
        </p>
      ) : null}

      {/* Review List */}
      {reviews.length > 0 && (
        <ul className="space-y-4">
          {reviews.map((review) => {
            const isOwner = currentUserId === review.userId;
            const isEditing = editingId === review.id;

            return (
              <li
                key={review.id}
                className="rounded-xl border border-stone-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-stone-900">
                      {review.userName}
                    </span>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-900 ring-1 ring-indigo-200">
                      Verified Purchase
                    </span>
                  </div>
                  <span className="text-xs text-stone-500">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {isEditing ? (
                  <form
                    onSubmit={(e) => handleUpdate(review.id, e)}
                    className="mt-3 space-y-3"
                  >
                    <select
                      value={editRating}
                      onChange={(e) => setEditRating(Number(e.target.value))}
                      aria-label="Edit rating"
                      className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm"
                    >
                      {[5, 4, 3, 2, 1].map((val) => (
                        <option key={val} value={val}>
                          {val} Star{val > 1 ? "s" : ""}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={3}
                      required
                      minLength={3}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={isPending}
                        className="rounded-lg bg-indigo-950 px-4 py-1.5 text-xs font-medium text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-stone-200 px-4 py-1.5 text-xs font-medium text-stone-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="mt-2 text-sm font-semibold text-amber-600">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}{" "}
                      <span className="ml-1 text-xs text-stone-500">
                        ({review.rating}/5)
                      </span>
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-stone-700">
                      {review.comment}
                    </p>

                    {isOwner && (
                      <div className="mt-3 flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(review.id);
                            setEditRating(review.rating);
                            setEditComment(review.comment);
                          }}
                          className="text-xs font-medium text-amber-700 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(review.id)}
                          className="text-xs font-medium text-rose-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
