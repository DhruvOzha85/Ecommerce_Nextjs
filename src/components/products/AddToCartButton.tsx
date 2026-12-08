"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { syncCartToServerIfLoggedIn } from "@/lib/cart-sync";
import { useCartStore } from "@/lib/stores/cart.store";

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  price?: number;
  image?: string;
  stock?: number;
  variant?: string;
  quantity?: number;
  disabled?: boolean;
}

export default function AddToCartButton({
  productId,
  productName,
  price = 0,
  image = "/images/logo.png",
  stock = 1,
  variant = "",
  quantity = 1,
  disabled = false,
}: AddToCartButtonProps) {
  const { status } = useSession();
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const isOutOfStock = disabled || stock <= 0;

  const handleAddToCart = async () => {
    if (isOutOfStock) return;

    addItem(
      {
        productId,
        name: productName,
        price,
        image,
        variant,
        quantity,
        stock,
      },
      stock
    );

    setAdded(true);
    setTimeout(() => {
      setAdded(false);
    }, 2500);

    await syncCartToServerIfLoggedIn(status === "authenticated");
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={isOutOfStock}
        onClick={handleAddToCart}
        className="w-full rounded-lg bg-indigo-950 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-900 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600 sm:w-auto"
      >
        {isOutOfStock
          ? "Out of Stock"
          : added
            ? "Added to Cart"
            : "Add to Cart"}
      </button>

      {added && (
        <p
          role="status"
          className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-900"
        >
          {productName}
          {variant ? ` (${variant})` : ""} added to cart!
        </p>
      )}
    </div>
  );
}
