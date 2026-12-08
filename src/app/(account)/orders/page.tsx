import Link from "next/link";
import { requireUserPage } from "@/lib/auth-helpers";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
} from "@/lib/order-status";
import { getUserOrders } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

interface OrdersPageProps {
  searchParams: Promise<{
    filter?: string;
  }>;
}

const filters = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
];

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const user = await requireUserPage("/orders");
  const resolved = await searchParams;
  const activeFilter = resolved.filter || "all";

  const orders = await getUserOrders(user.id, activeFilter);

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Order History
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
            My Orders
          </h1>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map((f) => {
          const isSelected = activeFilter === f.key;
          return (
            <Link
              key={f.key}
              href={f.key === "all" ? "/orders" : `/orders?filter=${f.key}`}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isSelected
                  ? "bg-indigo-950 text-white"
                  : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-lg border border-stone-200 bg-stone-50 p-8 text-center">
          <p className="text-base font-semibold text-stone-900">
            No orders found
          </p>
          <p className="mt-1 text-sm text-stone-600">
            You have no orders matching this filter yet.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block rounded-xl border border-stone-200 p-5 transition-colors hover:border-stone-300 hover:bg-stone-50"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold text-stone-900">
                    {order.orderNumber}
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    {new Date(order.createdAt).toLocaleDateString()} ·{" "}
                    {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                      ORDER_STATUS_BADGE_CLASSES[order.status]
                    }`}
                  >
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  <span className="text-base font-bold text-stone-900">
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
