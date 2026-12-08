import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import type { ProductPatchValues } from "@/lib/validations/product";
import OrderModel from "@/models/Order";
import ProductModel, { type IProductVariant } from "@/models/Product";
import type { Product, ProductsApiResponse } from "@/types/product";

export interface ProductQueryParams {
  category?: string;
  subCategory?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "rating";
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export interface ProductWriteInput {
  name: string;
  description: string;
  price: number;
  category: string;
  subCategory?: string;
  brand?: string;
  stock: number;
  image: string;
  images?: string[];
  variants?: IProductVariant[];
  isActive?: boolean;
  isFeatured?: boolean;
}

interface RawMongoProduct {
  _id: unknown;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  stock?: number;
  category?: string;
  subcategory?: string;
  brand?: string;
  image?: string;
  images?: string[];
  variants?: IProductVariant[];
  rating?: number;
  reviewCount?: number;
  numReviews?: number;
  isFeatured?: boolean;
  isActive?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function generateSlug(name: string): string {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Converts a MongoDB/Mongoose document into a plain JSON-serializable Product.
 */
export function serializeProduct(doc: RawMongoProduct): Product {
  const primaryImage = doc.image || doc.images?.[0] || "/images/logo.png";
  const images =
    Array.isArray(doc.images) && doc.images.length > 0
      ? doc.images
      : [primaryImage];
  const reviews = Number(doc.numReviews ?? doc.reviewCount ?? 0);

  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description ?? "",
    price: Number(doc.price),
    stock: Number(doc.stock ?? 0),
    category: doc.category ?? "General",
    subcategory: doc.subcategory ?? "general",
    brand: doc.brand ?? "Store Brand",
    image: primaryImage,
    images,
    variants: Array.isArray(doc.variants)
      ? doc.variants.map((v) => ({
          id: v.id,
          label: v.label,
          color: v.color,
          size: v.size,
          inStock: Boolean(v.inStock),
        }))
      : [],
    rating: Number(doc.rating ?? 5.0),
    reviewCount: reviews,
    isFeatured: Boolean(doc.isFeatured),
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : undefined,
  };
}

export async function getProducts(
  params: ProductQueryParams = {}
): Promise<ProductsApiResponse> {
  await connectToDatabase();

  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.limit ?? 12));

  const filter: Record<string, unknown> = {};
  if (!params.includeInactive) {
    filter.isActive = { $ne: false };
  }

  if (params.category?.trim()) {
    filter.category = new RegExp(`^${escapeRegex(params.category.trim())}$`, "i");
  }
  if (params.subCategory?.trim()) {
    filter.subcategory = new RegExp(
      `^${escapeRegex(params.subCategory.trim())}$`,
      "i"
    );
  }
  if (params.brand?.trim()) {
    filter.brand = new RegExp(`^${escapeRegex(params.brand.trim())}$`, "i");
  }
  if (params.search?.trim()) {
    const regex = new RegExp(escapeRegex(params.search.trim()), "i");
    filter.$or = [
      { name: regex },
      { brand: regex },
      { category: regex },
      { description: regex },
    ];
  }
  if (
    typeof params.minPrice === "number" ||
    typeof params.maxPrice === "number"
  ) {
    const priceFilter: Record<string, number> = {};
    if (typeof params.minPrice === "number" && Number.isFinite(params.minPrice)) {
      priceFilter.$gte = params.minPrice;
    }
    if (typeof params.maxPrice === "number" && Number.isFinite(params.maxPrice)) {
      priceFilter.$lte = params.maxPrice;
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }

  let sortStage: Record<string, 1 | -1> = { createdAt: -1 };
  if (params.sort === "price_asc") sortStage = { price: 1 };
  else if (params.sort === "price_desc") sortStage = { price: -1 };
  else if (params.sort === "rating") sortStage = { rating: -1, numReviews: -1 };

  const totalProducts = await ProductModel.countDocuments(filter);
  const totalPages =
    totalProducts === 0 ? 0 : Math.ceil(totalProducts / pageSize);
  const currentPage =
    totalPages > 0 && page > totalPages ? totalPages : page;

  const docs = await ProductModel.find(filter)
    .sort(sortStage)
    .skip((currentPage - 1) * pageSize)
    .limit(pageSize)
    .lean<RawMongoProduct[]>();

  return {
    success: true,
    data: docs.map(serializeProduct),
    pagination: {
      currentPage,
      pageSize,
      totalProducts,
      totalPages,
      hasNextPage: totalPages > 0 && currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    },
  };
}

export async function getProductById(
  id: string,
  options?: { noStore?: boolean; includeInactive?: boolean }
): Promise<Product | null> {
  await connectToDatabase();
  void options?.noStore;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  const filter: Record<string, unknown> = { _id: id };
  if (!options?.includeInactive) {
    filter.isActive = { $ne: false };
  }

  const doc = await ProductModel.findOne(filter).lean<RawMongoProduct | null>();
  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<Product[]> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];

  const docs = await ProductModel.find({
    _id: { $ne: productId },
    category: new RegExp(`^${escapeRegex(category)}$`, "i"),
    isActive: { $ne: false },
  })
    .sort({ rating: -1 })
    .limit(limit)
    .lean<RawMongoProduct[]>();

  return docs.map(serializeProduct);
}

export async function getCategorySummary(): Promise<
  { category: string; count: number }[]
> {
  await connectToDatabase();
  const rows = await ProductModel.aggregate<{ _id: string; count: number }>([
    { $match: { isActive: { $ne: false } } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 12 },
  ]);
  return rows.map((r) => ({ category: r._id || "General", count: r.count }));
}

export async function getStorefrontHighlights(): Promise<{
  featured: Product[];
  newArrivals: Product[];
  categories: { category: string; count: number }[];
}> {
  await connectToDatabase();
  const [featuredDocs, arrivalDocs, categories] = await Promise.all([
    ProductModel.find({ isActive: { $ne: false }, isFeatured: true })
      .sort({ rating: -1 })
      .limit(6)
      .lean<RawMongoProduct[]>(),
    ProductModel.find({ isActive: { $ne: false } })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean<RawMongoProduct[]>(),
    getCategorySummary(),
  ]);

  return {
    featured: featuredDocs.map(serializeProduct),
    newArrivals: arrivalDocs.map(serializeProduct),
    categories,
  };
}

export async function createProduct(data: ProductWriteInput): Promise<Product> {
  await connectToDatabase();

  const images =
    data.images && data.images.length > 0 ? data.images : [data.image];

  const created = await ProductModel.create({
    name: data.name,
    slug: generateSlug(data.name),
    description: data.description,
    price: data.price,
    category: data.category,
    subcategory: data.subCategory || "general",
    brand: data.brand || "Store Brand",
    stock: data.stock,
    image: data.image,
    images,
    variants: data.variants ?? [
      { id: `${generateSlug(data.name)}-std`, label: "Standard", inStock: data.stock > 0 },
    ],
    isActive: data.isActive !== false,
    isFeatured: Boolean(data.isFeatured),
  });

  return serializeProduct(created.toObject() as unknown as RawMongoProduct);
}

export async function updateProduct(
  id: string,
  data: ProductWriteInput
): Promise<Product | null> {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  const updateSet: Record<string, unknown> = {
    name: data.name,
    slug: generateSlug(data.name),
    description: data.description,
    price: data.price,
    category: data.category,
    stock: data.stock,
    image: data.image,
    images: data.images && data.images.length > 0 ? data.images : [data.image],
  };

  if (data.subCategory !== undefined) updateSet.subcategory = data.subCategory;
  if (data.brand !== undefined) updateSet.brand = data.brand;
  if (data.variants !== undefined) updateSet.variants = data.variants;
  if (data.isActive !== undefined) updateSet.isActive = data.isActive;
  if (data.isFeatured !== undefined) updateSet.isFeatured = data.isFeatured;

  const updated = await ProductModel.findByIdAndUpdate(
    id,
    { $set: updateSet },
    { returnDocument: "after", runValidators: true }
  ).lean<RawMongoProduct | null>();

  return updated ? serializeProduct(updated) : null;
}

export async function patchProduct(
  id: string,
  partialData: ProductPatchValues
): Promise<Product | null> {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  const updateFields: Record<string, unknown> = {};
  if (partialData.name !== undefined) {
    updateFields.name = partialData.name;
    updateFields.slug = generateSlug(partialData.name);
  }
  if (partialData.description !== undefined)
    updateFields.description = partialData.description;
  if (partialData.price !== undefined) updateFields.price = partialData.price;
  if (partialData.category !== undefined)
    updateFields.category = partialData.category;
  if (partialData.subCategory !== undefined)
    updateFields.subcategory = partialData.subCategory;
  if (partialData.brand !== undefined) updateFields.brand = partialData.brand;
  if (partialData.stock !== undefined) updateFields.stock = partialData.stock;
  if (partialData.image !== undefined) updateFields.image = partialData.image;
  if (partialData.images !== undefined)
    updateFields.images = partialData.images;
  if (partialData.variants !== undefined)
    updateFields.variants = partialData.variants;
  if (partialData.isActive !== undefined)
    updateFields.isActive = partialData.isActive;
  if (partialData.isFeatured !== undefined)
    updateFields.isFeatured = partialData.isFeatured;

  const updated = await ProductModel.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { returnDocument: "after", runValidators: true }
  ).lean<RawMongoProduct | null>();

  return updated ? serializeProduct(updated) : null;
}

/**
 * Soft-deletes (isActive: false) if the product appears in historical orders,
 * or hard-deletes if no orders reference it.
 */
export async function deleteProduct(
  id: string
): Promise<{ deleted: boolean; softDeleted: boolean }> {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { deleted: false, softDeleted: false };
  }

  const hasOrders = await OrderModel.exists({ "items.product": id });
  if (hasOrders) {
    const updated = await ProductModel.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { returnDocument: "after" }
    ).lean();
    return { deleted: Boolean(updated), softDeleted: true };
  }

  const deleted = await ProductModel.findByIdAndDelete(id).lean();
  return { deleted: Boolean(deleted), softDeleted: false };
}
