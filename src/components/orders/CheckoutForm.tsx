"use client";

import { useState, useTransition } from "react";
import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { placeOrderAction } from "@/actions/order.actions";
import { calculateOrderTotals } from "@/lib/pricing";
import { type CartItem, useCartStore } from "@/lib/stores/cart.store";
import { type CheckoutInput, checkoutSchema } from "@/lib/validations/order";

interface CheckoutFormProps {
  initialItems: CartItem[];
  defaultName?: string;
  initialPromo?: string;
}

export default function CheckoutForm({
  initialItems,
  defaultName = "",
  initialPromo = "",
}: CheckoutFormProps) {
  const router = useRouter();
  const clearCart = useCartStore((s) => s.clearCart);
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState(initialPromo);
  const [appliedCode, setAppliedCode] = useState(initialPromo);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  if (initialItems.length === 0) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
        <h1 className="text-2xl font-bold text-stone-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const rawSubtotal = initialItems.reduce(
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

  const onSubmit = (data: CheckoutInput) => {
    if (isPending) return;
    setServerError(null);

    const formData = new FormData();
    formData.set("fullName", data.fullName);
    formData.set("phone", data.phone);
    formData.set("addressLine", data.addressLine);
    formData.set("city", data.city);
    formData.set("state", data.state);
    formData.set("pincode", data.pincode);
    if (appliedPromo) {
      formData.set("promoCode", appliedPromo);
    }

    startTransition(async () => {
      const result = await placeOrderAction(formData);
      if (!result.success || !result.orderId) {
        setServerError(result.message);
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            if (messages?.[0]) {
              setError(field as keyof CheckoutInput, {
                type: "server",
                message: messages[0],
              });
            }
          }
        }
        return;
      }

      clearCart();
      router.push(`/orders/${result.orderId}/success`);
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
          Checkout · Cash on Delivery
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
          Shipping Details
        </h1>

        {serverError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {serverError}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-6 space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-fullName"
                className="block text-sm font-medium text-stone-700"
              >
                Full Name
              </label>
              <input
                id="checkout-fullName"
                type="text"
                {...register("fullName")}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? "checkout-fullName-error" : undefined
                }
                className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900"
              />
              {errors.fullName && (
                <p
                  id="checkout-fullName-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-sm font-medium text-stone-700"
              >
                Phone Number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                {...register("phone")}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? "checkout-phone-error" : undefined
                }
                placeholder="+1 555 123 4567"
                className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900"
              />
              {errors.phone && (
                <p
                  id="checkout-phone-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-addressLine"
              className="block text-sm font-medium text-stone-700"
            >
              Address Line
            </label>
            <input
              id="checkout-addressLine"
              type="text"
              {...register("addressLine")}
              aria-invalid={Boolean(errors.addressLine)}
              aria-describedby={
                errors.addressLine ? "checkout-address-error" : undefined
              }
              placeholder="123 Market Street, Apt 4B"
              className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900"
            />
            {errors.addressLine && (
              <p
                id="checkout-address-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.addressLine.message}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="checkout-city"
                className="block text-sm font-medium text-stone-700"
              >
                City
              </label>
              <input
                id="checkout-city"
                type="text"
                {...register("city")}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={
                  errors.city ? "checkout-city-error" : undefined
                }
                className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900"
              />
              {errors.city && (
                <p
                  id="checkout-city-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-state"
                className="block text-sm font-medium text-stone-700"
              >
                State
              </label>
              <input
                id="checkout-state"
                type="text"
                {...register("state")}
                aria-invalid={Boolean(errors.state)}
                aria-describedby={
                  errors.state ? "checkout-state-error" : undefined
                }
                className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900"
              />
              {errors.state && (
                <p
                  id="checkout-state-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.state.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-pincode"
                className="block text-sm font-medium text-stone-700"
              >
                Pincode / ZIP
              </label>
              <input
                id="checkout-pincode"
                type="text"
                {...register("pincode")}
                aria-invalid={Boolean(errors.pincode)}
                aria-describedby={
                  errors.pincode ? "checkout-pincode-error" : undefined
                }
                className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900"
              />
              {errors.pincode && (
                <p
                  id="checkout-pincode-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.pincode.message}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-700">
              Payment Method
            </p>
            <p className="mt-1 text-sm font-medium text-stone-900">
              Cash on Delivery (COD)
            </p>
            <p className="mt-0.5 text-xs text-stone-500">
              Pay in cash when your order arrives at your doorstep.
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-indigo-950 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Placing Order..." : `Place Order ($${total.toFixed(2)})`}
          </button>
        </form>
      </div>

      {/* Order Summary */}
      <aside className="h-fit rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">
          Items ({initialItems.length})
        </h2>
        <ul className="mt-4 divide-y divide-stone-100">
          {initialItems.map((item) => (
            <li
              key={`${item.productId}::${item.variant ?? ""}`}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded border border-stone-200 bg-stone-100">
                  <ProductImage
                    src={item.image || "/images/logo.png"}
                    alt={item.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="line-clamp-1 font-medium text-stone-900">
                    {item.name}
                  </p>
                  <p className="text-xs text-stone-500">
                    Qty: {item.quantity}
                    {item.variant ? ` · ${item.variant}` : ""}
                  </p>
                </div>
              </div>
              <span className="font-semibold text-stone-900">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
            placeholder="Promo code (WELCOME10)"
            aria-label="Promo code"
            className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs uppercase text-stone-900"
          />
          <button
            type="button"
            onClick={() => setAppliedCode(promoInput.trim())}
            className="rounded-lg bg-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-300"
          >
            Apply
          </button>
        </div>
        {promoError && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
            {promoError}
          </p>
        )}

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
            placeholder="Promo code (WELCOME10)"
            aria-label="Promo code"
            className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs uppercase text-stone-900"
          />
          <button
            type="button"
            onClick={() => setAppliedCode(promoInput.trim())}
            className="rounded-lg bg-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-300"
          >
            Apply
          </button>
        </div>
        {promoError && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
            {promoError}
          </p>
        )}

        <dl className="mt-4 space-y-2 border-t border-stone-200 pt-4 text-sm">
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
          <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-stone-900">
            <dt>Total (COD)</dt>
            <dd>${total.toFixed(2)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
