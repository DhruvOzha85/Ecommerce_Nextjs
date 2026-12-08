"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminAuth, requireAuth } from "@/lib/auth-helpers";
import type { OrderStatus } from "@/lib/order-status";
import {
  placeOrder,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import {
  checkoutSchema,
  orderReasonSchema,
  orderStatusUpdateSchema,
} from "@/lib/validations/order";

export interface OrderActionState {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  orderId?: string;
}

export async function placeOrderAction(
  formData: FormData
): Promise<OrderActionState> {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    addressLine: String(formData.get("addressLine") ?? ""),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    pincode: String(formData.get("pincode") ?? ""),
  };

  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the shipping address errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const promoCode = String(formData.get("promoCode") ?? "").trim() || undefined;
  const result = await placeOrder(auth.user.id, parsed.data, promoCode);
  if (!result.ok) {
    return { success: false, message: result.message };
  }

  revalidatePath("/orders");
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");

  return {
    success: true,
    message: "Order placed successfully.",
    orderId: result.order.id,
  };
}

export async function cancelOrderAction(
  orderId: string,
  formData: FormData
): Promise<OrderActionState> {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const parsed = orderReasonSchema.safeParse({
    reason: String(formData.get("reason") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please provide a valid cancellation reason.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await transitionOrderStatus({
    orderId,
    targetStatus: "CANCELLED",
    actorId: auth.user.id,
    actorRole: "USER",
    note: parsed.data.reason,
  });

  if (!result.ok) {
    return { success: false, message: result.message };
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);

  return { success: true, message: "Order cancelled and stock restored." };
}

export async function requestReturnAction(
  orderId: string,
  formData: FormData
): Promise<OrderActionState> {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const parsed = orderReasonSchema.safeParse({
    reason: String(formData.get("reason") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please provide a valid return reason.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await transitionOrderStatus({
    orderId,
    targetStatus: "RETURN_REQUESTED",
    actorId: auth.user.id,
    actorRole: "USER",
    note: parsed.data.reason,
  });

  if (!result.ok) {
    return { success: false, message: result.message };
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);

  return { success: true, message: "Return request submitted." };
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  formData: FormData
): Promise<OrderActionState> {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const parsed = orderStatusUpdateSchema.safeParse({
    targetStatus: String(formData.get("targetStatus") ?? ""),
    note: String(formData.get("note") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update payload.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await transitionOrderStatus({
    orderId,
    targetStatus: parsed.data.targetStatus as OrderStatus,
    actorId: auth.user.id,
    actorRole: "ADMIN",
    note: parsed.data.note,
  });

  if (!result.ok) {
    return { success: false, message: result.message };
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);

  return {
    success: true,
    message: `Order status updated to ${parsed.data.targetStatus}.`,
  };
}

export async function redirectToOrderSuccess(orderId: string): Promise<never> {
  redirect(`/orders/${orderId}/success`);
}
