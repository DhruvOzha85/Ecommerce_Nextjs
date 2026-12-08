import crypto from "node:crypto";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import {
  type ActorRole,
  canTransitionOrder,
  type OrderStatus,
} from "@/lib/order-status";
import { calculateOrderTotals } from "@/lib/pricing";
import type { CheckoutInput } from "@/lib/validations/order";
import CartModel from "@/models/Cart";
import OrderModel, { type IOrderItem } from "@/models/Order";
import ProductModel from "@/models/Product";
import RevenueEntryModel from "@/models/RevenueEntry";

export interface SerializedOrder {
  id: string;
  orderNumber: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  items: {
    productId: string;
    name: string;
    image: string;
    price: number;
    variant?: string;
    quantity: number;
  }[];
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
  };
  subtotal: number;
  discountAmount: number;
  promoCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: {
    status: OrderStatus;
    changedBy: string;
    role: ActorRole;
    note?: string;
    changedAt: string;
  }[];
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface RawOrderDoc {
  _id: mongoose.Types.ObjectId;
  orderNumber: string;
  user:
    | mongoose.Types.ObjectId
    | { _id: mongoose.Types.ObjectId; name?: string; email?: string };
  items: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant?: string;
    quantity: number;
  }[];
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
  };
  subtotal: number;
  discountAmount: number;
  promoCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: {
    status: OrderStatus;
    changedBy: mongoose.Types.ObjectId;
    role: ActorRole;
    note?: string;
    changedAt: Date;
  }[];
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export function serializeOrder(doc: RawOrderDoc): SerializedOrder {
  const userObj =
    doc.user && typeof doc.user === "object" && "email" in doc.user
      ? doc.user
      : null;

  return {
    id: String(doc._id),
    orderNumber: doc.orderNumber,
    userId: userObj ? String(userObj._id) : String(doc.user),
    customerName: userObj?.name,
    customerEmail: userObj?.email,
    items: doc.items.map((item) => ({
      productId: String(item.product),
      name: item.name,
      image: item.image,
      price: Number(item.price),
      variant: item.variant || undefined,
      quantity: item.quantity,
    })),
    shippingAddress: { ...doc.shippingAddress },
    subtotal: Number(doc.subtotal),
    discountAmount: Number(doc.discountAmount ?? 0),
    promoCode: doc.promoCode || undefined,
    shippingFee: Number(doc.shippingFee),
    total: Number(doc.total),
    paymentMethod: doc.paymentMethod,
    status: doc.status,
    statusHistory: (doc.statusHistory ?? []).map((entry) => ({
      status: entry.status,
      changedBy: String(entry.changedBy),
      role: entry.role,
      note: entry.note || undefined,
      changedAt: new Date(entry.changedAt).toISOString(),
    })),
    deliveredAt: doc.deliveredAt
      ? new Date(doc.deliveredAt).toISOString()
      : undefined,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `ORD-${ts}-${rand}`;
}

export async function placeOrder(
  userId: string,
  shippingAddress: CheckoutInput,
  promoCode?: string
): Promise<
  | { ok: true; order: SerializedOrder }
  | { ok: false; status: 400 | 409 | 500; message: string }
> {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { ok: false, status: 400, message: "Invalid user." };
  }

  const cart = await CartModel.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return {
      ok: false,
      status: 400,
      message: "Your cart is empty. Add items before checking out.",
    };
  }

  const session = await mongoose.startSession();
  try {
    let createdOrderId: string | null = null;
    let failureResult: {
      ok: false;
      status: 400 | 409 | 500;
      message: string;
    } | null = null;

    await session.withTransaction(async () => {
      const productIds = cart.items.map((i) => i.product);
      const products = await ProductModel.find({
        _id: { $in: productIds },
      })
        .session(session)
        .lean();

      const productMap = new Map(products.map((p) => [String(p._id), p]));

      const orderItems: IOrderItem[] = [];
      let rawSubtotal = 0;

      for (const cartItem of cart.items) {
        const prod = productMap.get(String(cartItem.product));
        if (!prod || prod.isActive === false) {
          failureResult = {
            ok: false,
            status: 409,
            message: "One or more products in your cart are no longer available.",
          };
          throw new Error("ABORT_ORDER");
        }

        if (cartItem.variant && Array.isArray(prod.variants) && prod.variants.length > 0) {
          const matchedVariant = prod.variants.find(
            (v) => v.label.toLowerCase() === cartItem.variant?.toLowerCase()
          );
          if (matchedVariant && !matchedVariant.inStock) {
            failureResult = {
              ok: false,
              status: 409,
              message: `${prod.name} (${cartItem.variant}) is currently out of stock.`,
            };
            throw new Error("ABORT_ORDER");
          }
        }

        // Atomic stock decrement inside transaction
        const decremented = await ProductModel.findOneAndUpdate(
          {
            _id: prod._id,
            isActive: { $ne: false },
            stock: { $gte: cartItem.quantity },
          },
          { $inc: { stock: -cartItem.quantity } },
          { session, returnDocument: "after" }
        );

        if (!decremented) {
          failureResult = {
            ok: false,
            status: 409,
            message: `Insufficient stock for "${prod.name}". Only ${prod.stock} available.`,
          };
          throw new Error("ABORT_ORDER");
        }

        const unitPrice = Number(prod.price);
        rawSubtotal += unitPrice * cartItem.quantity;
        orderItems.push({
          product: prod._id,
          name: prod.name,
          image: prod.image || prod.images?.[0] || "/images/logo.png",
          price: unitPrice,
          variant: cartItem.variant || "",
          quantity: cartItem.quantity,
        });
      }

      const { subtotal, discountAmount, appliedPromo, shippingFee, total } =
        calculateOrderTotals(rawSubtotal, promoCode);
      const orderDocs = await OrderModel.create(
        [
          {
            orderNumber: generateOrderNumber(),
            user: new mongoose.Types.ObjectId(userId),
            items: orderItems,
            shippingAddress,
            subtotal,
            discountAmount,
            promoCode: appliedPromo ?? undefined,
            shippingFee,
            total,
            paymentMethod: "COD",
            status: "PENDING",
            statusHistory: [
              {
                status: "PENDING",
                changedBy: new mongoose.Types.ObjectId(userId),
                role: "USER",
                note: "Order placed (Cash on Delivery)",
                changedAt: new Date(),
              },
            ],
            stockRestored: false,
          },
        ],
        { session }
      );

      createdOrderId = String(orderDocs[0]._id);

      // Clear database cart
      await CartModel.updateOne(
        { user: userId },
        { $set: { items: [] } },
        { session }
      );
    });

    if (failureResult) {
      return failureResult;
    }

    if (!createdOrderId) {
      return {
        ok: false,
        status: 500,
        message: "Unable to complete order placement.",
      };
    }

    const saved = await OrderModel.findById(createdOrderId).lean<RawOrderDoc>();
    if (!saved) {
      return { ok: false, status: 500, message: "Order could not be loaded." };
    }

    return { ok: true, order: serializeOrder(saved) };
  } catch (err) {
    if (err instanceof Error && err.message === "ABORT_ORDER") {
      // Handled by failureResult above, or fallback
      return {
        ok: false,
        status: 409,
        message: "Insufficient stock or unavailable product in your cart.",
      };
    }
    console.error("placeOrder error:", err);
    return {
      ok: false,
      status: 500,
      message: "Unable to place order right now. Please try again.",
    };
  } finally {
    await session.endSession();
  }
}

export async function getUserOrders(
  userId: string,
  filterKey: string = "all"
): Promise<SerializedOrder[]> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];

  const query: Record<string, unknown> = { user: userId };
  if (filterKey === "active") {
    query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filterKey === "delivered") {
    query.status = "DELIVERED";
  } else if (filterKey === "cancelled") {
    query.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filterKey === "returns") {
    query.status = {
      $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
    };
  }

  const docs = await OrderModel.find(query)
    .sort({ createdAt: -1 })
    .lean<RawOrderDoc[]>();

  return docs.map(serializeOrder);
}

export async function getOrderByIdForActor(
  orderId: string,
  actorId: string,
  actorRole: ActorRole
): Promise<SerializedOrder | null> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;

  const query: Record<string, unknown> = { _id: orderId };
  if (actorRole !== "ADMIN") {
    query.user = actorId;
  }

  const doc = await OrderModel.findOne(query)
    .populate("user", "name email")
    .lean<RawOrderDoc | null>();

  return doc ? serializeOrder(doc) : null;
}

export async function getAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  orders: SerializedOrder[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalOrders: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}> {
  await connectToDatabase();
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.limit ?? 15));

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status;
  }

  if (params.search?.trim()) {
    const term = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(term, "i");
    const matchingUsers = await mongoose
      .model("User")
      .find({ email: regex }, { _id: 1 })
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    filter.$or = [{ orderNumber: regex }, { user: { $in: userIds } }];
  }

  const totalOrders = await OrderModel.countDocuments(filter);
  const totalPages = totalOrders === 0 ? 0 : Math.ceil(totalOrders / pageSize);
  const currentPage =
    totalPages > 0 && page > totalPages ? totalPages : page;

  const docs = await OrderModel.find(filter)
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .skip((currentPage - 1) * pageSize)
    .limit(pageSize)
    .lean<RawOrderDoc[]>();

  return {
    orders: docs.map(serializeOrder),
    pagination: {
      currentPage,
      pageSize,
      totalOrders,
      totalPages,
      hasNextPage: totalPages > 0 && currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    },
  };
}

export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actorId: string;
  actorRole: ActorRole;
  note?: string;
}): Promise<
  | { ok: true; order: SerializedOrder }
  | { ok: false; status: 400 | 403 | 404 | 409; message: string }
> {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(params.orderId)) {
    return { ok: false, status: 400, message: "Invalid order ID." };
  }

  const existing = await OrderModel.findById(params.orderId).lean();
  if (!existing) {
    return { ok: false, status: 404, message: "Order not found." };
  }

  if (params.actorRole !== "ADMIN" && String(existing.user) !== params.actorId) {
    return {
      ok: false,
      status: 403,
      message: "You do not have permission to modify this order.",
    };
  }

  const check = canTransitionOrder(
    existing.status,
    params.targetStatus,
    params.actorRole,
    existing.deliveredAt
  );

  if (!check.allowed || !check.rule) {
    return {
      ok: false,
      status: 409,
      message: check.reason || "Invalid order status transition.",
    };
  }

  const cleanNote = (params.note ?? "").trim();
  if (check.rule.requiresReason && cleanNote.length < 3) {
    return {
      ok: false,
      status: 400,
      message: "A reason (at least 3 characters) is required for this action.",
    };
  }

  const now = new Date();
  const updateSet: Record<string, unknown> = {
    status: params.targetStatus,
  };
  if (params.targetStatus === "DELIVERED") {
    updateSet.deliveredAt = now;
  }

  // Atomic conditional update to prevent race conditions
  const updated = await OrderModel.findOneAndUpdate(
    { _id: params.orderId, status: existing.status },
    {
      $set: updateSet,
      $push: {
        statusHistory: {
          status: params.targetStatus,
          changedBy: new mongoose.Types.ObjectId(params.actorId),
          role: params.actorRole,
          note: cleanNote || check.rule.label,
          changedAt: now,
        },
      },
    },
    { returnDocument: "after" }
  )
    .populate("user", "name email")
    .lean<RawOrderDoc | null>();

  if (!updated) {
    return {
      ok: false,
      status: 409,
      message: "Order status was modified concurrently. Please refresh.",
    };
  }

  // Stock restoration (exactly once) for CANCELLED, REJECTED, RETURNED
  if (
    params.targetStatus === "CANCELLED" ||
    params.targetStatus === "REJECTED" ||
    params.targetStatus === "RETURNED"
  ) {
    const claimedRestore = await OrderModel.findOneAndUpdate(
      { _id: params.orderId, stockRestored: false },
      { $set: { stockRestored: true } },
      { returnDocument: "after" }
    );

    if (claimedRestore) {
      await Promise.all(
        updated.items.map((item) =>
          ProductModel.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } }
          )
        )
      );
    }
  }

  // Revenue Ledger entries (idempotent via unique { order, type } index)
  if (params.targetStatus === "DELIVERED") {
    await RevenueEntryModel.findOneAndUpdate(
      { order: updated._id, type: "SALE" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "SALE",
          amount: Math.abs(Number(updated.total)),
          createdAt: now,
        },
      },
      { upsert: true }
    );
  } else if (params.targetStatus === "RETURNED") {
    await RevenueEntryModel.findOneAndUpdate(
      { order: updated._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "REFUND",
          amount: -Math.abs(Number(updated.total)),
          createdAt: now,
        },
      },
      { upsert: true }
    );
  }

  return { ok: true, order: serializeOrder(updated) };
}
