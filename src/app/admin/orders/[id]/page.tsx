import ProductImage from "@/components/ui/ProductImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdminOrderActions from "@/components/admin/AdminOrderActions";
import { requireAdminAuth } from "@/lib/auth-helpers";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
} from "@/lib/order-status";
import { getOrderByIdForActor } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

interface AdminOrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    notFound();
  }

  const { id } = await params;
  const order = await getOrderByIdForActor(id, auth.user.id, "ADMIN");
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6 rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-medium text-amber-700 hover:underline"
          >
            ← Back to Orders
          </Link>
          <h1 className="mt-2 font-mono text-2xl font-bold text-stone-900">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Customer: {order.customerName || order.shippingAddress.fullName} (
            {order.customerEmail || "—"}) ·{" "}
            {new Date(order.createdAt).toLocaleString()}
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

      {/* Admin Status Actions */}
      <div className="rounded-xl border border-stone-200 bg-stone-50 p-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-700">
          Order Workflow Actions
        </h2>
        <AdminOrderActions
          orderId={order.id}
          currentStatus={order.status}
          deliveredAt={order.deliveredAt}
        />
      </div>

      {/* Items */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
          Items
        </h2>
        <ul className="mt-3 divide-y divide-stone-100 rounded-lg border border-stone-200">
          {order.items.map((item, idx) => (
            <li
              key={`${item.productId}-${idx}`}
              className="flex items-center justify-between gap-4 p-4"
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
                  <p className="font-medium text-stone-900">{item.name}</p>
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

      {/* Shipping & Totals */}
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
            Totals ({order.paymentMethod})
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <dt>Subtotal</dt>
              <dd>${order.subtotal.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Shipping</dt>
              <dd>${order.shippingFee.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-2 font-bold text-stone-900">
              <dt>Total</dt>
              <dd>${order.total.toFixed(2)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Status Timeline */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
          Status History
        </h2>
        <ol className="mt-3 space-y-3">
          {order.statusHistory.map((entry, idx) => (
            <li
              key={`${entry.status}-${idx}`}
              className="rounded-lg border border-stone-200 p-4"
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
    </div>
  );
}
