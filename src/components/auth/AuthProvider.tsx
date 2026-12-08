"use client";

import { useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";

function CartSyncManager() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const setItems = useCartStore((s) => s.setItems);
  const clearCart = useCartStore((s) => s.clearCart);
  const prevStatusRef = useRef<string>(status);
  const lastUserIdRef = useRef<string | null>(null);
  const syncingRef = useRef(false);

  useEffect(() => {
    if (!hasHydrated) return;

    const userId = session?.user?.id;

    // Handle logout transition: clear local Zustand cart, preserve DB cart
    if (prevStatusRef.current === "authenticated" && status === "unauthenticated") {
      if (lastUserIdRef.current && typeof window !== "undefined") {
        window.sessionStorage.removeItem(`cart_synced_${lastUserIdRef.current}`);
      }
      lastUserIdRef.current = null;
      clearCart();
    }

    prevStatusRef.current = status;

    if (status !== "authenticated" || !userId || syncingRef.current) {
      return;
    }

    lastUserIdRef.current = userId;
    const syncKey = `cart_synced_${userId}`;
    if (typeof window !== "undefined" && window.sessionStorage.getItem(syncKey)) {
      return;
    }

    syncingRef.current = true;
    const guestItems = useCartStore.getState().items.map((item) => ({
      productId: item.productId,
      variant: item.variant ?? "",
      quantity: item.quantity,
    }));

    fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: guestItems, mode: "merge" }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.success && Array.isArray(payload.data)) {
          setItems(payload.data);
          if (typeof window !== "undefined") {
            window.sessionStorage.setItem(syncKey, "1");
          }
        }
      })
      .catch(() => {
        // Silent retry on next mount if network failed
      })
      .finally(() => {
        syncingRef.current = false;
      });
  }, [status, session?.user?.id, hasHydrated, setItems, clearCart]);

  return null;
}

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <CartSyncManager />
      {children}
    </SessionProvider>
  );
}
