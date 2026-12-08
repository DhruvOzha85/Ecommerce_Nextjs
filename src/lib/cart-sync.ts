import { useCartStore } from "@/lib/stores/cart.store";

export async function syncCartToServerIfLoggedIn(
  isAuthenticated: boolean
): Promise<void> {
  if (!isAuthenticated) return;
  const items = useCartStore.getState().items.map((item) => ({
    productId: item.productId,
    variant: item.variant ?? "",
    quantity: item.quantity,
  }));

  try {
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, mode: "replace" }),
    });
    if (res.ok) {
      const payload = await res.json();
      if (payload?.success && Array.isArray(payload.data)) {
        useCartStore.getState().setItems(payload.data);
      }
    }
  } catch {
    // Keep optimistic Zustand state if transient network error occurs
  }
}
