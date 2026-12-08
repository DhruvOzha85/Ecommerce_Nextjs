import { getAdminDateRanges } from "@/lib/date-ranges";
import { connectToDatabase } from "@/lib/mongodb";
import type { OrderStatus } from "@/lib/order-status";
import { type SerializedOrder, serializeOrder } from "@/lib/services/order.service";
import OrderModel from "@/models/Order";
import ProductModel from "@/models/Product";
import RevenueEntryModel from "@/models/RevenueEntry";
import ReviewModel from "@/models/Review";
import UserModel from "@/models/User";

export interface AdminDashboardStats {
  orderStats: {
    totalOrders: number;
    pendingOrders: number;
    confirmedShippedOrders: number;
    deliveredOrders: number;
    cancelledRejectedOrders: number;
    returnRequestedOrders: number;
  };
  revenueStats: {
    todayRevenue: number;
    yesterdayRevenue: number;
    thisWeekRevenue: number;
    lastWeekRevenue: number;
    totalRevenue: number;
  };
  catalogStats: {
    totalProducts: number;
    totalCustomers: number;
  };
  recentOrders: SerializedOrder[];
  lowStockProducts: {
    id: string;
    name: string;
    stock: number;
    category: string;
    price: number;
  }[];
}

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const result = await RevenueEntryModel.aggregate<{ total: number }>([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return Number((result[0]?.total ?? 0).toFixed(2));
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await connectToDatabase();

  const ranges = getAdminDateRanges();

  const [
    statusCounts,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    totalRevenueAgg,
    totalProducts,
    totalCustomers,
    recentOrderDocs,
    lowStockDocs,
  ] = await Promise.all([
    OrderModel.aggregate<{ _id: OrderStatus; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    sumRevenueInRange(ranges.today.start, ranges.today.end),
    sumRevenueInRange(ranges.yesterday.start, ranges.yesterday.end),
    sumRevenueInRange(ranges.thisWeek.start, ranges.thisWeek.end),
    sumRevenueInRange(ranges.lastWeek.start, ranges.lastWeek.end),
    RevenueEntryModel.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    ProductModel.countDocuments({ isActive: { $ne: false } }),
    UserModel.countDocuments({ role: "USER" }),
    OrderModel.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    ProductModel.find({ isActive: { $ne: false }, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .select("_id name stock category price")
      .lean(),
  ]);

  const countMap = new Map<OrderStatus, number>(
    statusCounts.map((s) => [s._id, s.count])
  );

  const pendingOrders = countMap.get("PENDING") ?? 0;
  const confirmedShippedOrders =
    (countMap.get("CONFIRMED") ?? 0) + (countMap.get("SHIPPED") ?? 0);
  const deliveredOrders = countMap.get("DELIVERED") ?? 0;
  const cancelledRejectedOrders =
    (countMap.get("CANCELLED") ?? 0) + (countMap.get("REJECTED") ?? 0);
  const returnRequestedOrders = countMap.get("RETURN_REQUESTED") ?? 0;

  let totalOrders = 0;
  for (const row of statusCounts) {
    totalOrders += row.count;
  }

  return {
    orderStats: {
      totalOrders,
      pendingOrders,
      confirmedShippedOrders,
      deliveredOrders,
      cancelledRejectedOrders,
      returnRequestedOrders,
    },
    revenueStats: {
      todayRevenue,
      yesterdayRevenue,
      thisWeekRevenue,
      lastWeekRevenue,
      totalRevenue: Number((totalRevenueAgg[0]?.total ?? 0).toFixed(2)),
    },
    catalogStats: {
      totalProducts,
      totalCustomers,
    },
    recentOrders: recentOrderDocs.map((doc) =>
      serializeOrder(doc as unknown as Parameters<typeof serializeOrder>[0])
    ),
    lowStockProducts: lowStockDocs.map((p) => ({
      id: String(p._id),
      name: p.name,
      stock: Number(p.stock ?? 0),
      category: p.category ?? "General",
      price: Number(p.price),
    })),
  };
}

export async function getAdminUsersAndReviews(): Promise<{
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
    orderCount: number;
    totalSpent: number;
    createdAt: string;
  }[];
  reviews: {
    id: string;
    productId: string;
    productName: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
  }[];
}> {
  await connectToDatabase();

  const [users, orderStats, reviewDocs] = await Promise.all([
    UserModel.find({}).sort({ createdAt: -1 }).limit(50).lean(),
    OrderModel.aggregate<{
      _id: unknown;
      orderCount: number;
      totalSpent: number;
    }>([
      {
        $group: {
          _id: "$user",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$total" },
        },
      },
    ]),
    ReviewModel.find({})
      .populate("product", "name")
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
  ]);

  const orderMap = new Map(
    orderStats.map((row) => [
      String(row._id),
      { orderCount: row.orderCount, totalSpent: Number(row.totalSpent.toFixed(2)) },
    ])
  );

  return {
    users: users.map((u) => {
      const stats = orderMap.get(String(u._id)) ?? {
        orderCount: 0,
        totalSpent: 0,
      };
      return {
        id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        orderCount: stats.orderCount,
        totalSpent: stats.totalSpent,
        createdAt: new Date(u.createdAt).toISOString(),
      };
    }),
    reviews: reviewDocs.map((r) => {
      const prod = r.product as unknown as { _id?: unknown; name?: string } | null;
      const usr = r.user as unknown as { name?: string } | null;
      return {
        id: String(r._id),
        productId: prod?._id ? String(prod._id) : "",
        productName: prod?.name || "Product",
        userName: usr?.name || "Customer",
        rating: r.rating,
        comment: r.comment,
        createdAt: new Date(r.createdAt).toISOString(),
      };
    }),
  };
}
