import { z } from "zod";

export const productVariantSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
  color: z.string().trim().optional(),
  size: z.string().trim().optional(),
  inStock: z.boolean().default(true),
});

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(120, "Product name must be 120 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description must be 1000 characters or fewer"),
  price: z
    .number({ message: "Price must be a valid number" })
    .positive("Price must be greater than 0"),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .max(60, "Category must be 60 characters or fewer"),
  subCategory: z.string().trim().max(60).optional().default("general"),
  brand: z.string().trim().max(60).optional().default("Store Brand"),
  stock: z
    .number({ message: "Stock quantity must be a valid number" })
    .int("Stock quantity must be a whole number")
    .min(0, "Stock quantity cannot be negative"),
  image: z
    .string()
    .trim()
    .url("Please provide a valid image URL (including https://)"),
  images: z.array(z.string().trim().url()).optional(),
  variants: z.array(productVariantSchema).optional(),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
});

export type ProductFormValues = z.infer<typeof productSchema>;

export type ProductFieldName =
  | "name"
  | "description"
  | "price"
  | "category"
  | "subCategory"
  | "brand"
  | "stock"
  | "image";

export interface ProductActionState {
  success: boolean;
  message: string;
  fieldErrors?: Partial<Record<ProductFieldName, string>>;
  values?: {
    name?: string;
    description?: string;
    price?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    stock?: string;
    image?: string;
  };
}

export const productPatchSchema = productSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export type ProductPatchValues = z.infer<typeof productPatchSchema>;
