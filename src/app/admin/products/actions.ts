"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import {
  createProduct,
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import {
  type ProductActionState,
  type ProductFieldName,
  productSchema,
} from "@/lib/validations/product";

function extractFormStrings(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    price: String(formData.get("price") ?? ""),
    category: String(formData.get("category") ?? ""),
    subCategory: String(formData.get("subCategory") ?? "general"),
    brand: String(formData.get("brand") ?? "Store Brand"),
    stock: String(formData.get("stock") ?? ""),
    image: String(formData.get("image") ?? ""),
    isActive: formData.get("isActive") !== "false",
    isFeatured: formData.get("isFeatured") === "true",
  };
}

function parseAndValidateProduct(formData: FormData) {
  const raw = extractFormStrings(formData);
  const values = {
    name: raw.name,
    description: raw.description,
    price: raw.price,
    category: raw.category,
    subCategory: raw.subCategory,
    brand: raw.brand,
    stock: raw.stock,
    image: raw.image,
  };

  const numericPrice =
    raw.price.trim() === "" ? Number.NaN : Number(raw.price);
  const numericStock =
    raw.stock.trim() === "" ? Number.NaN : Number(raw.stock);

  const parsed = productSchema.safeParse({
    name: raw.name,
    description: raw.description,
    price: numericPrice,
    category: raw.category,
    subCategory: raw.subCategory,
    brand: raw.brand,
    stock: numericStock,
    image: raw.image,
    isActive: raw.isActive,
    isFeatured: raw.isFeatured,
  });

  if (!parsed.success) {
    const fieldErrors: Partial<Record<ProductFieldName, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as ProductFieldName | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }

    return {
      ok: false as const,
      state: {
        success: false,
        message: "Please fix the validation errors below.",
        fieldErrors,
        values,
      } satisfies ProductActionState,
    };
  }

  return {
    ok: true as const,
    data: parsed.data,
    values,
  };
}

export async function createProductAction(
  formData: FormData
): Promise<ProductActionState> {
  const values = extractFormStrings(formData);

  const auth = await requireAdmin();
  if (!auth.authorized) {
    return {
      success: false,
      message: auth.message || "Unauthorized action.",
      values,
    };
  }

  const validation = parseAndValidateProduct(formData);
  if (!validation.ok) {
    return validation.state;
  }

  let createdId: string | number;
  try {
    const created = await createProduct(validation.data);
    createdId = created.id;
  } catch {
    return {
      success: false,
      message: "Unable to create product. Please try again.",
      values: validation.values,
    };
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${createdId}`);
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateProductAction(
  id: string,
  formData: FormData
): Promise<ProductActionState> {
  const values = extractFormStrings(formData);

  const auth = await requireAdmin();
  if (!auth.authorized) {
    return {
      success: false,
      message: auth.message || "Unauthorized action.",
      values,
    };
  }

  let existingProduct = null;
  try {
    existingProduct = await getProductById(id, { includeInactive: true });
  } catch {
    return {
      success: false,
      message: "Unable to verify product right now. Please try again.",
      values,
    };
  }

  if (!existingProduct) {
    return {
      success: false,
      message: "Product not found.",
      values,
    };
  }

  const validation = parseAndValidateProduct(formData);
  if (!validation.ok) {
    return validation.state;
  }

  try {
    const updated = await updateProduct(id, validation.data);
    if (!updated) {
      return {
        success: false,
        message: "Product no longer exists.",
        values: validation.values,
      };
    }
  } catch {
    return {
      success: false,
      message: "Unable to update product. Please try again.",
      values: validation.values,
    };
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}/edit`);
  redirect("/admin/products");
}

export async function deleteProductAction(
  id: string
): Promise<{ success: boolean; message: string }> {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return {
      success: false,
      message: auth.message || "Unauthorized action.",
    };
  }

  try {
    const existing = await getProductById(id, { includeInactive: true });
    if (!existing) {
      return {
        success: false,
        message: "Product does not exist or has already been deleted.",
      };
    }

    const result = await deleteProduct(id);
    if (!result.deleted) {
      return {
        success: false,
        message: "Product does not exist or has already been deleted.",
      };
    }
  } catch {
    return {
      success: false,
      message: "Unable to delete product. Please try again.",
    };
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}
