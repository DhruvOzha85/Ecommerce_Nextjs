"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { syncCartToServerIfLoggedIn } from "@/lib/cart-sync";
import { useCartStore } from "@/lib/stores/cart.store";

interface QuickAddButtonProps {
  productId: string;
  name: string;
  price: number;
  image: string;
  stock: number;
}

export default function QuickAddButton({
  productId,
  name,
  price,
  image,
  stock,
}: QuickAddButtonProps) {
  const { status } = useSession();
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (stock <= 0) return;

    addItem(
      {
        productId,
        name,
        price,
        image,
        variant: "",
        quantity: 1,
        stock,
      },
      stock
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    await syncCartToServerIfLoggedIn(status === "authenticated");
  };

  return (
    <button
      type="button"
      disabled={stock <= 0}
      onClick={handleQuickAdd}
      className="rounded-lg bg-indigo-950 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-900 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
    >
      {stock <= 0 ? "Sold Out" : added ? "Added ✓" : "+ Quick Add"}
    </button>
  );
}
