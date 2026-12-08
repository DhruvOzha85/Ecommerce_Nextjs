"use client";

import { useState } from "react";
import Link from "next/link";
import BackButton from "@/components/BackButton";
import AddToCartButton from "@/components/products/AddToCartButton";
import QuantitySelector from "@/components/products/QuantitySelector";
import VariantSelector from "@/components/products/VariantSelector";
import WishlistToggleButton from "@/components/wishlist/WishlistToggleButton";
import type { ProductVariant } from "@/types/product";

interface ProductPurchaseControlsProps {
  productId: string;
  productName: string;
  price: number;
  image: string;
  brand?: string;
  category?: string;
  stock: number;
  variants?: ProductVariant[];
}

export default function ProductPurchaseControls({
  productId,
  productName,
  price,
  image,
  brand,
  category,
  stock,
  variants = [],
}: ProductPurchaseControlsProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    variants[0] ?? null
  );
  const [quantity, setQuantity] = useState<number>(1);

  const variantInStock = selectedVariant ? selectedVariant.inStock : true;
  const effectiveStock = variantInStock ? stock : 0;

  return (
    <div className="space-y-6 border-t border-stone-200 pt-8">
      {variants.length > 0 && (
        <VariantSelector
          variants={variants}
          selectedVariantId={selectedVariant?.id}
          onSelect={(variant) => setSelectedVariant(variant)}
        />
      )}

      <QuantitySelector
        quantity={quantity}
        max={Math.max(1, stock)}
        onChange={setQuantity}
      />

      <div className="flex flex-wrap items-start gap-3 pt-2">
        <AddToCartButton
          productId={productId}
          productName={productName}
          price={price}
          image={image}
          stock={effectiveStock}
          variant={selectedVariant?.label ?? ""}
          quantity={quantity}
          disabled={effectiveStock <= 0}
        />

        <WishlistToggleButton
          productId={productId}
          name={productName}
          price={price}
          image={image}
          brand={brand}
          category={category}
          stock={stock}
        />

        <BackButton label="Back to Previous Page" />

        <Link
          href="/products"
          className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          All Products
        </Link>
      </div>
    </div>
  );
}
