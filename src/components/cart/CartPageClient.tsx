"use client";

import { useState } from "react";
import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { syncCartToServerIfLoggedIn } from "@/lib/cart-sync";
import { calculateOrderTotals, FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CartPageClient() {
  const { status } = useSession();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const increaseQuantity = useCartStore((s) => s.increaseQuantity);
  const decreaseQuantity = useCartStore((s) => s.decreaseQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const [promoInput, setPromoInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");

  const isAuthenticated = status === "authenticated";

  if (!hasHydrated) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-xs">
        <div className="h-6 w-40 animate-pulse rounded bg-stone-200" />
        <div className="mt-6 space-y-4">
          <div className="h-24 animate-pulse rounded-xl bg-stone-100" />
          <div className="h-24 animate-pulse rounded-xl bg-stone-100" />
        </div>
      </div>
    );
  }

  const rawSubtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const {
    subtotal,
    discountAmount,
    appliedPromo,
    promoError,
    shippingFee,
    total,
  } = calculateOrderTotals(rawSubtotal, appliedCode);

  const handleIncrease = async (productId: string, variant?: string, stock?: number) => {
    increaseQuantity(productId, variant, stock);
    await syncCartToServerIfLoggedIn(isAuthenticated);
  };

  const handleDecrease = async (productId: string, variant?: string) => {
    decreaseQuantity(productId, variant);
    await syncCartToServerIfLoggedIn(isAuthenticated);
  };

  const handleRemove = async (productId: string, variant?: string) => {
    removeItem(productId, variant);
    await syncCartToServerIfLoggedIn(isAuthenticated);
  };

  const handleClear = async () => {
    clearCart();
    await syncCartToServerIfLoggedIn(isAuthenticated);
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
          Shopping Cart
        </p>
        <h1 className="mt-2 text-2xl font-bold text-stone-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Browse our catalog and add items to get started.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-full bg-indigo-950 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-900"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const checkoutTarget = appliedPromo
    ? `/checkout?promo=${encodeURIComponent(appliedPromo)}`
    : "/checkout";
  const checkoutHref = isAuthenticated
    ? checkoutTarget
    : `/login?callbackUrl=${encodeURIComponent(checkoutTarget)}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              Shopping Cart
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              {items.reduce((sum, i) => sum + i.quantity, 0)} item(s) in your cart
            </p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-stone-200 px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            Clear Cart
          </button>
        </div>

        <ul className="divide-y divide-stone-200">
          {items.map((item) => {
            const key = `${item.productId}::${item.variant ?? ""}`;
            const itemSubtotal = item.price * item.quantity;
            return (
              <li
                key={key}
                className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                    <ProductImage
                      src={item.image || "/images/logo.png"}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <Link
                      href={`/products/${item.productId}`}
                      className="text-base font-semibold text-stone-900 hover:text-indigo-700 hover:underline"
                    >
                      {item.name}
                    </Link>
                    {item.variant && (
                      <p className="mt-0.5 text-xs text-stone-500">
                        Variant: {item.variant}
                      </p>
                    )}
                    <p className="mt-1 text-sm font-medium text-stone-700">
                      ${item.price.toFixed(2)} each
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-stone-200 bg-white">
                    <button
                      type="button"
                      onClick={() => handleDecrease(item.productId, item.variant)}
                      disabled={item.quantity <= 1}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="px-3 py-1.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="min-w-9 border-x border-stone-200 px-2.5 py-1.5 text-center font-mono text-sm font-semibold text-stone-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleIncrease(item.productId, item.variant, item.stock)
                      }
                      disabled={
                        item.stock !== undefined && item.quantity >= item.stock
                      }
                      aria-label={`Increase quantity of ${item.name}`}
                      className="px-3 py-1.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <p className="min-w-20 text-right font-semibold text-indigo-950">
                    ${itemSubtotal.toFixed(2)}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleRemove(item.productId, item.variant)}
                    className="text-xs font-medium text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Order Summary + Promo Code */}
      <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-stone-900">Order Summary</h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setAppliedCode(promoInput.trim());
          }}
          className="mt-4 flex gap-2"
        >
          <input
            type="text"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
            placeholder="Promo code (e.g. WELCOME10)"
            aria-label="Promo code"
            className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 uppercase"
          />
          <button
            type="submit"
            className="rounded-lg bg-stone-200 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-300"
          >
            Apply
          </button>
        </form>

        {promoError && (
          <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
            {promoError}
          </p>
        )}
        {appliedPromo && (
          <p className="mt-2 text-xs font-medium text-emerald-700">
            Code {appliedPromo} applied (-${discountAmount.toFixed(2)})
          </p>
        )}

        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between text-stone-600">
            <dt>Subtotal</dt>
            <dd className="font-medium text-stone-900">${subtotal.toFixed(2)}</dd>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <dt>Discount ({appliedPromo})</dt>
              <dd className="font-medium">-${discountAmount.toFixed(2)}</dd>
            </div>
          )}
          <div className="flex justify-between text-stone-600">
            <dt>Shipping</dt>
            <dd className="font-medium text-stone-900">
              {shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}
            </dd>
          </div>
          {shippingFee > 0 && (
            <p className="text-xs text-amber-700">
              Add $
              {(
                FREE_SHIPPING_THRESHOLD -
                Math.max(0, subtotal - discountAmount)
              ).toFixed(2)}{" "}
              more for free shipping.
            </p>
          )}
          <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-indigo-950">
            <dt>Total</dt>
            <dd>${total.toFixed(2)}</dd>
          </div>
        </dl>

        <Link
          href={checkoutHref}
          className="mt-6 block w-full rounded-full bg-indigo-950 px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-indigo-900"
        >
          Proceed to Checkout
        </Link>

        {!isAuthenticated && (
          <p className="mt-3 text-center text-xs text-stone-500">
            You will be asked to sign in before placing your order.
          </p>
        )}
      </aside>
    </div>
  );
}
