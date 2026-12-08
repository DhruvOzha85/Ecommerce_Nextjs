import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be 100 characters or fewer"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, "Please enter a valid phone number"),
  addressLine: z
    .string()
    .trim()
    .min(5, "Address line must be at least 5 characters")
    .max(200, "Address line must be 200 characters or fewer"),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(80, "City must be 80 characters or fewer"),
  state: z
    .string()
    .trim()
    .min(2, "State is required")
    .max(80, "State must be 80 characters or fewer"),
  pincode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\-\s]{4,12}$/, "Please enter a valid pincode / postal code"),
});

export const orderReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Please provide a reason (at least 3 characters)")
    .max(500, "Reason must be 500 characters or fewer"),
});

export const orderStatusUpdateSchema = z.object({
  targetStatus: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(500).optional().default(""),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type OrderReasonInput = z.infer<typeof orderReasonSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
