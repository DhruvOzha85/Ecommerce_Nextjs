import Link from "next/link";
import AdminDeleteReviewButton from "@/components/admin/AdminDeleteReviewButton";
import { getAdminUsersAndReviews } from "@/lib/services/stats.service";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const { users, reviews } = await getAdminUsersAndReviews();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-700">
          Admin Management · /admin/users
        </p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900">
          Users &amp; Reviews
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          View registered customers, order totals, and moderate product reviews.
        </p>
      </div>

      {/* Users Table */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
          Registered Users ({users.length})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Orders</th>
                <th className="py-3 pr-4">Total Spent</th>
                <th className="py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-stone-50/70">
                  <td className="py-3 pr-4 font-medium text-stone-900">
                    {u.name}
                  </td>
                  <td className="py-3 pr-4 text-stone-600">{u.email}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                        u.role === "ADMIN"
                          ? "bg-indigo-50 text-indigo-800 ring-indigo-200"
                          : "bg-stone-100 text-stone-700 ring-stone-200"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-stone-700">{u.orderCount}</td>
                  <td className="py-3 pr-4 font-semibold text-stone-900">
                    ${u.totalSpent.toFixed(2)}
                  </td>
                  <td className="py-3 text-xs text-stone-500">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reviews Moderation */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
          Recent Customer Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">No reviews submitted yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-100">
            {reviews.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-start justify-between gap-4 py-4"
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-stone-900">
                      {r.userName}
                    </span>
                    <span className="text-stone-400">on</span>
                    <Link
                      href={`/products/${r.productId}`}
                      className="font-medium text-indigo-700 hover:underline"
                    >
                      {r.productName}
                    </Link>
                    <span className="text-xs font-semibold text-amber-600">
                      ★ {r.rating}/5
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-stone-600">{r.comment}</p>
                </div>
                <AdminDeleteReviewButton reviewId={r.id} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
