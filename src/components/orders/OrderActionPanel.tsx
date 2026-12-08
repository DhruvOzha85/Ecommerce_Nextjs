"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  cancelOrderAction,
  requestReturnAction,
} from "@/actions/order.actions";
import {
  getAllowedTransitions,
  type OrderStatus,
} from "@/lib/order-status";

interface OrderActionPanelProps {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string;
}

export default function OrderActionPanel({
  orderId,
  currentStatus,
  deliveredAt,
}: OrderActionPanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeAction, setActiveAction] = useState<
    "CANCELLED" | "RETURN_REQUESTED" | null
  >(null);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const allowed = getAllowedTransitions(currentStatus, "USER", deliveredAt);
  if (allowed.length === 0) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAction) return;

    if (!window.confirm("Are you sure you want to proceed with this action?")) {
      return;
    }

    setFeedback(null);
    const fd = new FormData();
    fd.set("reason", reason);

    startTransition(async () => {
      const res =
        activeAction === "CANCELLED"
          ? await cancelOrderAction(orderId, fd)
          : await requestReturnAction(orderId, fd);

      if (!res.success) {
        setFeedback({ type: "error", text: res.message });
        return;
      }

      setActiveAction(null);
      setReason("");
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-4 border-t border-stone-200 pt-6">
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

      {!activeAction ? (
        <div className="flex flex-wrap gap-3">
          {allowed.map((rule) => (
            <button
              key={rule.to}
              type="button"
              onClick={() =>
                setActiveAction(
                  rule.to as "CANCELLED" | "RETURN_REQUESTED"
                )
              }
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                rule.to === "CANCELLED"
                  ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                  : "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
              }`}
            >
              {rule.label}
            </button>
          ))}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-5"
        >
          <p className="text-sm font-semibold text-stone-900">
            {activeAction === "CANCELLED"
              ? "Reason for Cancellation"
              : "Reason for Return Request"}
          </p>
          <textarea
            rows={3}
            required
            minLength={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Please explain why..."
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-indigo-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {isPending ? "Submitting..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveAction(null);
                setReason("");
              }}
              className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700"
            >
              Back
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
