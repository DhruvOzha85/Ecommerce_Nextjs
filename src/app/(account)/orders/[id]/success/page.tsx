import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUserPage } from "@/lib/auth-helpers";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";
import { getOrderByIdForActor } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

interface OrderSuccessPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderSuccessPage({
  params,
}: OrderSuccessPageProps) {
  const user = await requireUserPage("/orders");
  const { id } = await params;

  const order = await getOrderByIdForActor(id, user.id, "USER");
  if (!order) {
    notFound();
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
        Order Confirmed
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
        Thank you for your order!
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        Order Number:{" "}
        <span className="font-mono font-semibold text-stone-900">
          {order.orderNumber}
        </span>{" "}
        · Status:{" "}
        <span className="font-semibold text-amber-700">
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Items
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex justify-between text-stone-700">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-semibold text-stone-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-stone-900">
            <span>Total (COD)</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>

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
            {order.shippingAddress.phone}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={`/orders/${order.id}`}
          className="rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
