import { z } from "zod";

export const reviewSchema = z.object({
  rating: z
    .number({ message: "Rating must be a number" })
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5"),
  comment: z
    .string()
    .trim()
    .min(3, "Comment must be at least 3 characters")
    .max(1000, "Comment must be 1000 characters or fewer"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
