import Link from "next/link";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
} from "@/lib/order-status";
import { getAdminOrders } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

interface AdminOrdersPageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
    page?: string;
  }>;
}

const statusFilters = [
  { key: "PENDING", label: "Pending" },
  { key: "ALL", label: "All" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
];

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const resolved = await searchParams;
  const status = resolved.status || "PENDING";
  const search = resolved.search || "";
  const page = Number.parseInt(resolved.page || "1", 10) || 1;

  const { orders, pagination } = await getAdminOrders({
    status,
    search,
    page,
    limit: 15,
  });

  const buildHref = (nextPage: number) => {
    const params = new URLSearchParams();
    params.set("status", status);
    if (search) params.set("search", search);
    params.set("page", String(nextPage));
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Admin Management · /admin/orders
          </p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">
            Manage Orders
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {pagination.totalOrders} order(s) matching filter.
          </p>
        </div>

        <form method="GET" action="/admin/orders" className="flex gap-2">
          <input type="hidden" name="status" value={status} />
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            className="w-60 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-950 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900"
          >
            Search
          </button>
        </form>
      </div>

      {/* Status Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {statusFilters.map((f) => {
          const active = status === f.key;
          const params = new URLSearchParams({ status: f.key });
          if (search) params.set("search", search);
          return (
            <Link
              key={f.key}
              href={`/admin/orders?${params.toString()}`}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active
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
          <p className="text-sm font-medium text-stone-700">
            No orders found for this filter.
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <th className="py-3 pr-4">Order #</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Items</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-stone-50/70">
                  <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-stone-900">
                    {order.orderNumber}
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="font-medium text-stone-900">
                      {order.customerName || order.shippingAddress.fullName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {order.customerEmail || "—"}
                    </p>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-stone-600">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 pr-4 text-stone-600">
                    {order.items.reduce((sum, i) => sum + i.quantity, 0)}
                  </td>
                  <td className="py-3.5 pr-4 font-semibold text-stone-900">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                        ORDER_STATUS_BADGE_CLASSES[order.status]
                      }`}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-stone-200 pt-4">
          <p className="text-sm text-stone-600">
            Page {pagination.currentPage} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            {pagination.hasPreviousPage && (
              <Link
                href={buildHref(pagination.currentPage - 1)}
                className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700"
              >
                Previous
              </Link>
            )}
            {pagination.hasNextPage && (
              <Link
                href={buildHref(pagination.currentPage + 1)}
                className="rounded-lg bg-indigo-950 px-4 py-2 text-sm font-medium text-white"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
