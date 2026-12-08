import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import type { CartItem } from "@/lib/stores/cart.store";
import type { CartItemInput } from "@/lib/validations/cart";
import CartModel from "@/models/Cart";
import ProductModel from "@/models/Product";

interface PopulatedProduct {
  _id: mongoose.Types.ObjectId;
  name: string;
  price: number;
  image?: string;
  images?: string[];
  stock: number;
  isActive?: boolean;
}

function normalizeVariant(variant?: string): string {
  return (variant ?? "").trim();
}

function makeKey(productId: string, variant?: string): string {
  return `${productId}::${normalizeVariant(variant)}`;
}

async function resolveAndValidateItems(
  rawItems: { productId: string; variant?: string; quantity: number }[]
): Promise<{
  dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[];
  clientItems: CartItem[];
}> {
  const validObjectIds = Array.from(
    new Set(
      rawItems
        .map((i) => i.productId)
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
    )
  );

  if (validObjectIds.length === 0) {
    return { dbItems: [], clientItems: [] };
  }

  const products = await ProductModel.find({
    _id: { $in: validObjectIds },
    isActive: { $ne: false },
    stock: { $gt: 0 },
  })
    .select("_id name price image images stock isActive")
    .lean<PopulatedProduct[]>();

  const productMap = new Map<string, PopulatedProduct>(
    products.map((p) => [String(p._id), p])
  );

  // Deduplicate by productId + variant
  const mergedMap = new Map<
    string,
    { product: PopulatedProduct; variant: string; quantity: number }
  >();

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product) continue;

    const variant = normalizeVariant(item.variant);
    const key = makeKey(item.productId, variant);
    const existing = mergedMap.get(key);
    const combinedQty = (existing?.quantity ?? 0) + Math.max(1, item.quantity);
    const cappedQty = Math.min(product.stock, combinedQty);

    if (cappedQty <= 0) continue;

    mergedMap.set(key, {
      product,
      variant,
      quantity: cappedQty,
    });
  }

  const dbItems: {
    product: mongoose.Types.ObjectId;
    variant: string;
    quantity: number;
  }[] = [];
  const clientItems: CartItem[] = [];

  for (const entry of mergedMap.values()) {
    dbItems.push({
      product: entry.product._id,
      variant: entry.variant,
      quantity: entry.quantity,
    });

    clientItems.push({
      productId: String(entry.product._id),
      name: entry.product.name,
      price: Number(entry.product.price),
      image:
        entry.product.image || entry.product.images?.[0] || "/images/logo.png",
      variant: entry.variant,
      quantity: entry.quantity,
      stock: entry.product.stock,
    });
  }

  return { dbItems, clientItems };
}

export async function getUserCart(userId: string): Promise<CartItem[]> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return [];
  }

  const cart = await CartModel.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return [];
  }

  const rawItems = cart.items.map((item) => ({
    productId: String(item.product),
    variant: item.variant ?? "",
    quantity: item.quantity,
  }));

  const { dbItems, clientItems } = await resolveAndValidateItems(rawItems);

  // Persist cleanup if unavailable/out-of-stock items were dropped
  if (dbItems.length !== cart.items.length) {
    await CartModel.updateOne({ user: userId }, { $set: { items: dbItems } });
  }

  return clientItems;
}

export async function saveUserCart(
  userId: string,
  items: CartItemInput[]
): Promise<CartItem[]> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const { dbItems, clientItems } = await resolveAndValidateItems(items);

  await CartModel.findOneAndUpdate(
    { user: userId },
    { $set: { user: new mongoose.Types.ObjectId(userId), items: dbItems } },
    { upsert: true, returnDocument: "after" }
  );

  return clientItems;
}

export async function mergeGuestCart(
  userId: string,
  guestItems: CartItemInput[]
): Promise<CartItem[]> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const existingCart = await CartModel.findOne({ user: userId }).lean();
  const existingRaw = (existingCart?.items ?? []).map((item) => ({
    productId: String(item.product),
    variant: item.variant ?? "",
    quantity: item.quantity,
  }));

  const combinedRaw = [
    ...existingRaw,
    ...guestItems.map((g) => ({
      productId: g.productId,
      variant: g.variant ?? "",
      quantity: g.quantity,
    })),
  ];

  const { dbItems, clientItems } = await resolveAndValidateItems(combinedRaw);

  await CartModel.findOneAndUpdate(
    { user: userId },
    { $set: { user: new mongoose.Types.ObjectId(userId), items: dbItems } },
    { upsert: true, returnDocument: "after" }
  );

  return clientItems;
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(userId)) return;
  await CartModel.updateOne({ user: userId }, { $set: { items: [] } });
}
