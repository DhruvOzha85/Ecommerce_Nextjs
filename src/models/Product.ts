import mongoose, { type Document, type Model, Schema } from "mongoose";

export interface IProductVariant {
  id: string;
  label: string;
  color?: string;
  size?: string;
  inStock: boolean;
}

export interface IProduct {
  name: string;
  slug?: string;
  description?: string;
  price: number;
  stock: number;
  category: string;
  subcategory?: string;
  brand: string;
  image?: string;
  images: string[];
  variants: IProductVariant[];
  rating: number;
  reviewCount: number;
  numReviews: number;
  isFeatured: boolean;
  isActive: boolean;
}

export interface IProductDocument extends IProduct, Document {
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    color: { type: String, trim: true },
    size: { type: String, trim: true },
    inStock: { type: Boolean, default: true },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProductDocument>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    category: {
      type: String,
      trim: true,
      default: "General",
      index: true,
    },
    subcategory: {
      type: String,
      trim: true,
      default: "general",
      index: true,
    },
    brand: {
      type: String,
      trim: true,
      default: "Store Brand",
      index: true,
    },
    image: {
      type: String,
      trim: true,
      default: "/images/logo.png",
    },
    images: {
      type: [String],
      default: [],
    },
    variants: {
      type: [ProductVariantSchema],
      default: [],
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ category: 1, subcategory: 1, isActive: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ rating: -1 });

const ProductModel: Model<IProductDocument> =
  (mongoose.models.Product as Model<IProductDocument>) ||
  mongoose.model<IProductDocument>("Product", ProductSchema);

export default ProductModel;
