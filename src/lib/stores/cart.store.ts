import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant?: string;
  quantity: number;
  stock?: number;
}

interface CartState {
  items: CartItem[];
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  addItem: (item: CartItem, maxStock?: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string, maxStock?: number) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
}

function normalizeVariant(variant?: string): string {
  return (variant ?? "").trim();
}

function isSameCartLine(
  item: CartItem,
  productId: string,
  variant?: string
): boolean {
  return (
    item.productId === productId &&
    normalizeVariant(item.variant) === normalizeVariant(variant)
  );
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),

      addItem: (newItem, maxStock) =>
        set((state) => {
          const cap = maxStock ?? newItem.stock ?? Number.POSITIVE_INFINITY;
          if (cap <= 0) return state;

          const normalizedVar = normalizeVariant(newItem.variant);
          const existingIndex = state.items.findIndex((i) =>
            isSameCartLine(i, newItem.productId, normalizedVar)
          );

          if (existingIndex > -1) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            const nextQty = Math.min(
              cap,
              Math.max(1, current.quantity + Math.max(1, newItem.quantity))
            );
            updated[existingIndex] = {
              ...current,
              price: newItem.price,
              name: newItem.name,
              image: newItem.image,
              stock: newItem.stock ?? current.stock,
              quantity: nextQty,
            };
            return { items: updated };
          }

          const initialQty = Math.min(cap, Math.max(1, newItem.quantity));
          return {
            items: [
              ...state.items,
              {
                ...newItem,
                variant: normalizedVar,
                quantity: initialQty,
              },
            ],
          };
        }),

      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !isSameCartLine(i, productId, variant)
          ),
        })),

      increaseQuantity: (productId, variant, maxStock) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (!isSameCartLine(item, productId, variant)) return item;
            const cap = maxStock ?? item.stock ?? Number.POSITIVE_INFINITY;
            return {
              ...item,
              quantity: Math.min(cap, item.quantity + 1),
            };
          }),
        })),

      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (!isSameCartLine(item, productId, variant)) return item;
            return {
              ...item,
              quantity: Math.max(1, item.quantity - 1),
            };
          }),
        })),

      clearCart: () => set({ items: [] }),

      setItems: (items) =>
        set({
          items: items.map((item) => ({
            ...item,
            variant: normalizeVariant(item.variant),
            quantity: Math.max(1, item.quantity),
          })),
        }),
    }),
    {
      name: "ecommerce-cart-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
