import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import OrderActionPanel from "@/components/orders/OrderActionPanel";
import { requireUserPage } from "@/lib/auth-helpers";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
} from "@/lib/order-status";
import { getOrderByIdForActor } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const user = await requireUserPage("/orders");
  const { id } = await params;

  const order = await getOrderByIdForActor(id, user.id, "USER");
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8 rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <Link
            href="/orders"
            className="text-xs font-medium text-amber-700 hover:underline"
          >
            ← Back to My Orders
          </Link>
          <h1 className="mt-2 font-mono text-2xl font-bold text-stone-900">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Placed on {new Date(order.createdAt).toLocaleString()} ·{" "}
            {order.paymentMethod}
          </p>
        </div>

        <span
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 ${
            ORDER_STATUS_BADGE_CLASSES[order.status]
          }`}
        >
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      {/* Items */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
          Order Items
        </h2>
        <ul className="mt-3 divide-y divide-stone-100 rounded-lg border border-stone-200">
          {order.items.map((item, idx) => (
            <li
              key={`${item.productId}-${idx}`}
              className="flex items-center justify-between gap-4 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded border border-stone-200 bg-stone-100">
                  <ProductImage
                    src={item.image || "/images/logo.png"}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-medium text-stone-900 hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-stone-500">
                    Qty: {item.quantity} × ${item.price.toFixed(2)}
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
      </div>

      {/* Address & Totals */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Shipping Address
          </h2>
          <p className="mt-2 text-sm font-semibold text-stone-900">
            {order.shippingAddress.fullName}
          </p>
          <p className="mt-1 text-sm text-stone-600">
            {order.shippingAddress.addressLine}
          </p>
          <p className="text-sm text-stone-600">
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Phone: {order.shippingAddress.phone}
          </p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-stone-50 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Payment Summary
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <dt>Subtotal</dt>
              <dd className="font-medium text-stone-900">
                ${order.subtotal.toFixed(2)}
              </dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Shipping Fee</dt>
              <dd className="font-medium text-stone-900">
                {order.shippingFee === 0
                  ? "Free"
                  : `$${order.shippingFee.toFixed(2)}`}
              </dd>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-stone-900">
              <dt>Total ({order.paymentMethod})</dt>
              <dd>${order.total.toFixed(2)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Status Timeline */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
          Status Timeline
        </h2>
        <ol className="mt-3 space-y-3">
          {order.statusHistory.map((entry, idx) => (
            <li
              key={`${entry.status}-${idx}`}
              className="rounded-lg border border-stone-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-stone-900">
                  {ORDER_STATUS_LABELS[entry.status]} ({entry.role})
                </span>
                <span className="text-xs text-stone-500">
                  {new Date(entry.changedAt).toLocaleString()}
                </span>
              </div>
              {entry.note && (
                <p className="mt-1 text-xs text-stone-600">{entry.note}</p>
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* Cancel / Return Actions */}
      <OrderActionPanel
        orderId={order.id}
        currentStatus={order.status}
        deliveredAt={order.deliveredAt}
      />
    </div>
  );
}
