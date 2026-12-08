import Link from "next/link";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
} from "@/lib/order-status";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-stone-200 bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
          Overview · Live MongoDB Metrics
        </p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-xs text-stone-500">
          Revenue and date ranges are calculated in server local time from the
          RevenueEntry ledger.
        </p>
      </div>

      {/* Revenue Ledger Cards */}
      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
          Revenue Ledger
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Today", value: stats.revenueStats.todayRevenue },
            { label: "Yesterday", value: stats.revenueStats.yesterdayRevenue },
            { label: "This Week", value: stats.revenueStats.thisWeekRevenue },
            { label: "Last Week", value: stats.revenueStats.lastWeekRevenue },
            { label: "Total Net", value: stats.revenueStats.totalRevenue },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-lg border border-stone-200 bg-stone-50 p-4"
            >
              <p className="text-xs font-medium text-stone-500">{card.label}</p>
              <p className="mt-1 text-xl font-bold text-stone-900">
                ${card.value.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order & Catalog Statistics */}
      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
          Order &amp; Store Metrics
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Orders", value: stats.orderStats.totalOrders },
            { label: "Pending Orders", value: stats.orderStats.pendingOrders },
            {
              label: "Confirmed / Shipped",
              value: stats.orderStats.confirmedShippedOrders,
            },
            { label: "Delivered Orders", value: stats.orderStats.deliveredOrders },
            {
              label: "Cancelled / Rejected",
              value: stats.orderStats.cancelledRejectedOrders,
            },
            {
              label: "Return Requests",
              value: stats.orderStats.returnRequestedOrders,
            },
            {
              label: "Active Products",
              value: stats.catalogStats.totalProducts,
            },
            {
              label: "Customers",
              value: stats.catalogStats.totalCustomers,
            },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-stone-200 bg-stone-50 p-4"
            >
              <p className="text-xs font-medium text-stone-500">
                {metric.label}
              </p>
              <p className="mt-1 text-2xl font-bold text-stone-900">
                {metric.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Orders & Low-Stock Products */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-amber-700 hover:underline"
            >
              View all →
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">No orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-stone-100">
              {stats.recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono font-semibold text-stone-900 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-xs text-stone-500">
                      {order.customerEmail || order.shippingAddress.fullName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                        ORDER_STATUS_BADGE_CLASSES[order.status]
                      }`}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                    <span className="font-semibold text-stone-900">
                      ${order.total.toFixed(2)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
              Low-Stock Products (≤ 5)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-amber-700 hover:underline"
            >
              Manage →
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              All active products have healthy stock.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-stone-100">
              {stats.lowStockProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="font-medium text-stone-900 hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-stone-500">{product.category}</p>
                  </div>
                  <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                    {product.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
