import { z } from "zod";

export const reviewStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
  "HIDDEN",
]);

export const createReviewSchema = z.object({
  orderItemId: z.string().min(1).optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z.string().trim().min(5).max(3000),
}).strict();

export const reviewListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const adminReviewQuerySchema = reviewListQuerySchema.extend({
  status: reviewStatusSchema.optional(),
  productId: z.string().min(1).optional(),
});

export const updateReviewStatusSchema = z.object({
  status: reviewStatusSchema,
}).strict();