"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminUpdateOrderStatusAction } from "@/actions/order.actions";
import {
  getAllowedTransitions,
  type OrderStatus,
  type TransitionRule,
} from "@/lib/order-status";

interface AdminOrderActionsProps {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string;
}

export default function AdminOrderActions({
  orderId,
  currentStatus,
  deliveredAt,
}: AdminOrderActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedRule, setSelectedRule] = useState<TransitionRule | null>(null);
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const allowed = getAllowedTransitions(currentStatus, "ADMIN", deliveredAt);
  if (allowed.length === 0) {
    return (
      <p className="text-sm text-stone-500">
        No further status transitions available (terminal or waiting on customer).
      </p>
    );
  }

  const executeTransition = (rule: TransitionRule, reasonNote: string) => {
    setFeedback(null);
    const fd = new FormData();
    fd.set("targetStatus", rule.to);
    fd.set("note", reasonNote);

    startTransition(async () => {
      const res = await adminUpdateOrderStatusAction(orderId, fd);
      if (!res.success) {
        setFeedback({ type: "error", text: res.message });
        return;
      }
      setSelectedRule(null);
      setNote("");
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    });
  };

  const handleRuleClick = (rule: TransitionRule) => {
    if (rule.requiresReason) {
      setSelectedRule(rule);
      setNote("");
      return;
    }

    if (!window.confirm(`Confirm action: ${rule.label}?`)) {
      return;
    }
    executeTransition(rule, rule.label);
  };

  const handleReasonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRule) return;
    if (!window.confirm(`Confirm action: ${selectedRule.label}?`)) {
      return;
    }
    executeTransition(selectedRule, note);
  };

  return (
    <div className="space-y-4">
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

      {!selectedRule ? (
        <div className="flex flex-wrap gap-3">
          {allowed.map((rule) => {
            const isDestructive =
              rule.to === "REJECTED" ||
              rule.to === "CANCELLED" ||
              rule.to === "RETURN_REJECTED";
            return (
              <button
                key={rule.to}
                type="button"
                disabled={isPending}
                onClick={() => handleRuleClick(rule)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${
                  isDestructive
                    ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    : "bg-indigo-950 text-white hover:bg-indigo-900"
                }`}
              >
                {rule.label}
              </button>
            );
          })}
        </div>
      ) : (
        <form
          onSubmit={handleReasonSubmit}
          className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-4"
        >
          <p className="text-sm font-semibold text-stone-900">
            {selectedRule.label} — Reason Required
          </p>
          <textarea
            rows={3}
            required
            minLength={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Enter reason for this status change..."
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-indigo-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {isPending ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => setSelectedRule(null)}
              className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
