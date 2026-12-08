"use client";

import { useWishlistStore } from "@/lib/stores/wishlist.store";

interface WishlistToggleButtonProps {
  productId: string;
  name: string;
  price: number;
  image: string;
  brand?: string;
  category?: string;
  stock: number;
  compact?: boolean;
}

export default function WishlistToggleButton({
  productId,
  name,
  price,
  image,
  brand,
  category,
  stock,
  compact = false,
}: WishlistToggleButtonProps) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(productId));
  const toggleItem = useWishlistStore((s) => s.toggleItem);

  const active = hasHydrated && isWishlisted;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleItem({
          productId,
          name,
          price,
          image,
          brand,
          category,
          stock,
        });
      }}
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      className={`rounded-lg border font-medium transition-colors ${
        compact ? "px-2.5 py-1 text-xs" : "px-4 py-2.5 text-sm"
      } ${
        active
          ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
          : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
      }`}
    >
      {active ? "♥ Wishlisted" : "♡ Wishlist"}
    </button>
  );
}
