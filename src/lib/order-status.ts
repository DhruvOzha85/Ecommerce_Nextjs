export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type ActorRole = "USER" | "ADMIN";

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: ActorRole[];
  requiresReason: boolean;
  label: string;
}

export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const RETURN_WINDOW_DAYS = 7;

/**
 * Single shared order status transition map used by both server-side
 * validation and UI action buttons.
 */
export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Shipped",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Delivered",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      label: "Request Return",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Approve Return",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
    },
  ],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export function isWithinReturnWindow(
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = new Date(deliveredAt);
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  return diffMs >= 0 && diffMs <= RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: ActorRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (
      currentStatus === "DELIVERED" &&
      rule.to === "RETURN_REQUESTED" &&
      !isWithinReturnWindow(deliveredAt)
    ) {
      return false;
    }
    return true;
  });
}

export function canTransitionOrder(
  currentStatus: OrderStatus,
  targetStatus: OrderStatus,
  role: ActorRole,
  deliveredAt?: Date | string | null
): { allowed: boolean; rule?: TransitionRule; reason?: string } {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  const rule = rules.find((r) => r.to === targetStatus);

  if (!rule) {
    return {
      allowed: false,
      reason: `Transition from ${currentStatus} to ${targetStatus} is not allowed.`,
    };
  }

  if (!rule.allowedRoles.includes(role)) {
    return {
      allowed: false,
      reason: `Role ${role} is not permitted to transition order to ${targetStatus}.`,
    };
  }

  if (
    currentStatus === "DELIVERED" &&
    targetStatus === "RETURN_REQUESTED" &&
    !isWithinReturnWindow(deliveredAt)
  ) {
    return {
      allowed: false,
      reason: `Return window of ${RETURN_WINDOW_DAYS} days after delivery has expired.`,
    };
  }

  return { allowed: true, rule };
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return Rejected",
};

export const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  CONFIRMED: "bg-sky-50 text-sky-800 ring-sky-200",
  SHIPPED: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  DELIVERED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-700 ring-slate-200",
  REJECTED: "bg-rose-50 text-rose-800 ring-rose-200",
  RETURN_REQUESTED: "bg-orange-50 text-orange-800 ring-orange-200",
  RETURNED: "bg-purple-50 text-purple-800 ring-purple-200",
  RETURN_REJECTED: "bg-rose-50 text-rose-800 ring-rose-200",
};
