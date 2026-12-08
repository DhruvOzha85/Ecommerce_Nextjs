"use server";

import { requireAuth } from "@/lib/auth-helpers";
import { mergeGuestCart, saveUserCart } from "@/lib/services/cart.service";
import type { CartItem } from "@/lib/stores/cart.store";
import { cartItemInputSchema, type CartItemInput } from "@/lib/validations/cart";
import { z } from "zod";

export async function syncCartAfterLoginAction(
  guestItems: CartItemInput[]
): Promise<{ success: boolean; message: string; items?: CartItem[] }> {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const parsed = z.array(cartItemInputSchema).safeParse(guestItems);
  if (!parsed.success) {
    return { success: false, message: "Invalid cart items." };
  }

  try {
    const merged = await mergeGuestCart(auth.user.id, parsed.data);
    return {
      success: true,
      message: "Cart synchronized.",
      items: merged,
    };
  } catch {
    return { success: false, message: "Unable to synchronize cart." };
  }
}

export async function saveCartAction(
  items: CartItemInput[]
): Promise<{ success: boolean; message: string; items?: CartItem[] }> {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const parsed = z.array(cartItemInputSchema).safeParse(items);
  if (!parsed.success) {
    return { success: false, message: "Invalid cart items." };
  }

  try {
    const saved = await saveUserCart(auth.user.id, parsed.data);
    return { success: true, message: "Cart saved.", items: saved };
  } catch {
    return { success: false, message: "Unable to save cart." };
  }
}
