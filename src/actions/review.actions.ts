"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAuth, requireAuth } from "@/lib/auth-helpers";
import {
  adminDeleteProductReview,
  createProductReview,
  deleteProductReview,
  updateProductReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review";

export interface ReviewActionResult {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export async function addReviewAction(
  productId: string,
  formData: FormData
): Promise<ReviewActionResult> {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const parsed = reviewSchema.safeParse({
    rating: Number(formData.get("rating")),
    comment: String(formData.get("comment") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await createProductReview(auth.user.id, productId, parsed.data);
  if (!result.ok) {
    return { success: false, message: result.message };
  }

  revalidatePath(`/products/${productId}`);
  return { success: true, message: "Review submitted." };
}

export async function updateReviewAction(
  reviewId: string,
  formData: FormData
): Promise<ReviewActionResult> {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const parsed = reviewSchema.safeParse({
    rating: Number(formData.get("rating")),
    comment: String(formData.get("comment") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await updateProductReview(auth.user.id, reviewId, parsed.data);
  if (!result.ok) {
    return { success: false, message: result.message };
  }

  revalidatePath(`/products/${result.productId}`);
  return { success: true, message: "Review updated." };
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ReviewActionResult> {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const result = await deleteProductReview(auth.user.id, reviewId);
  if (!result.ok) {
    return { success: false, message: result.message };
  }

  revalidatePath(`/products/${result.productId}`);
  return { success: true, message: "Review deleted." };
}

export async function adminDeleteReviewAction(
  reviewId: string
): Promise<ReviewActionResult> {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return { success: false, message: auth.message };
  }

  const result = await adminDeleteProductReview(reviewId);
  if (!result.ok) {
    return { success: false, message: result.message };
  }

  revalidatePath(`/products/${result.productId}`);
  revalidatePath("/admin/users");
  return { success: true, message: "Review removed by administrator." };
}
