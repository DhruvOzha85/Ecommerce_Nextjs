import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import type { ReviewInput } from "@/lib/validations/review";
import OrderModel from "@/models/Order";
import ProductModel from "@/models/Product";
import ReviewModel from "@/models/Review";

export interface SerializedReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PopulatedReviewDoc {
  _id: mongoose.Types.ObjectId;
  product: mongoose.Types.ObjectId;
  user:
    | { _id: mongoose.Types.ObjectId; name?: string }
    | mongoose.Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function canUserReviewProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  await connectToDatabase();
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }

  const deliveredOrder = await OrderModel.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });

  return Boolean(deliveredOrder);
}

async function recalculateProductRating(productId: string): Promise<void> {
  const stats = await ReviewModel.aggregate<{
    avgRating: number;
    count: number;
  }>([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const count = stats[0]?.count ?? 0;
  const avgRating = count > 0 ? Number(stats[0].avgRating.toFixed(2)) : 5.0;

  await ProductModel.updateOne(
    { _id: productId },
    {
      $set: {
        rating: avgRating,
        numReviews: count,
        reviewCount: count,
      },
    }
  );
}

export async function getProductReviews(productId: string): Promise<{
  reviews: SerializedReview[];
  averageRating: number;
  totalReviews: number;
}> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { reviews: [], averageRating: 0, totalReviews: 0 };
  }

  const docs = await ReviewModel.find({ product: productId })
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .lean<PopulatedReviewDoc[]>();

  const reviews: SerializedReview[] = docs.map((doc) => {
    const userObj =
      doc.user && typeof doc.user === "object" && "name" in doc.user
        ? doc.user
        : null;
    const userId = userObj ? String(userObj._id) : String(doc.user);
    return {
      id: String(doc._id),
      productId: String(doc.product),
      userId,
      userName: userObj?.name || "Verified Customer",
      rating: doc.rating,
      comment: doc.comment,
      verifiedPurchase: true,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  });

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
          ).toFixed(2)
        )
      : 0;

  return { reviews, averageRating, totalReviews };
}

export async function createProductReview(
  userId: string,
  productId: string,
  input: ReviewInput
): Promise<
  | { ok: true }
  | { ok: false; status: 400 | 403 | 404 | 409; message: string }
> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { ok: false, status: 400, message: "Invalid product ID." };
  }

  const productExists = await ProductModel.exists({ _id: productId });
  if (!productExists) {
    return { ok: false, status: 404, message: "Product not found." };
  }

  const eligible = await canUserReviewProduct(userId, productId);
  if (!eligible) {
    return {
      ok: false,
      status: 403,
      message: "Only customers who have received this product can leave a review.",
    };
  }

  const existing = await ReviewModel.exists({
    product: productId,
    user: userId,
  });
  if (existing) {
    return {
      ok: false,
      status: 409,
      message: "You have already reviewed this product.",
    };
  }

  await ReviewModel.create({
    product: productId,
    user: userId,
    rating: input.rating,
    comment: input.comment,
  });

  await recalculateProductRating(productId);
  return { ok: true };
}

export async function updateProductReview(
  userId: string,
  reviewId: string,
  input: ReviewInput
): Promise<
  | { ok: true; productId: string }
  | { ok: false; status: 400 | 403 | 404; message: string }
> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { ok: false, status: 400, message: "Invalid review ID." };
  }

  const review = await ReviewModel.findById(reviewId);
  if (!review) {
    return { ok: false, status: 404, message: "Review not found." };
  }

  if (String(review.user) !== userId) {
    return {
      ok: false,
      status: 403,
      message: "You can only edit your own reviews.",
    };
  }

  review.rating = input.rating;
  review.comment = input.comment;
  await review.save();

  const productId = String(review.product);
  await recalculateProductRating(productId);
  return { ok: true, productId };
}

export async function deleteProductReview(
  userId: string,
  reviewId: string
): Promise<
  | { ok: true; productId: string }
  | { ok: false; status: 400 | 403 | 404; message: string }
> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { ok: false, status: 400, message: "Invalid review ID." };
  }

  const review = await ReviewModel.findById(reviewId);
  if (!review) {
    return { ok: false, status: 404, message: "Review not found." };
  }

  if (String(review.user) !== userId) {
    return {
      ok: false,
      status: 403,
      message: "You can only delete your own reviews.",
    };
  }

  const productId = String(review.product);
  await ReviewModel.deleteOne({ _id: reviewId });
  await recalculateProductRating(productId);
  return { ok: true, productId };
}

export async function adminDeleteProductReview(
  reviewId: string
): Promise<{ ok: true; productId: string } | { ok: false; message: string }> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { ok: false, message: "Invalid review ID." };
  }

  const review = await ReviewModel.findById(reviewId);
  if (!review) {
    return { ok: false, message: "Review not found." };
  }

  const productId = String(review.product);
  await ReviewModel.deleteOne({ _id: reviewId });
  await recalculateProductRating(productId);
  return { ok: true, productId };
}
