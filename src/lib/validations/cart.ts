import { z } from "zod";

export const cartItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  variant: z.string().trim().optional().default(""),
  quantity: z
    .number({ message: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
});

export const cartPutSchema = z.object({
  items: z.array(cartItemInputSchema),
  mode: z.enum(["merge", "replace"]).optional().default("replace"),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CartPutInput = z.infer<typeof cartPutSchema>;
