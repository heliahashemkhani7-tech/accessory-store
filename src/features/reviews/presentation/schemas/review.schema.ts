import { z } from "zod";

export const reviewStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
  "HIDDEN",
]);

const reviewContentSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z.string().trim().min(5).max(3000),
}).strict();

export const createReviewSchema = reviewContentSchema.extend({
  orderItemId: z.string().min(1).optional(),
});


export const publicReviewSortSchema = z.enum([
  "newest",
  "oldest",
  "highest",
  "lowest",
]);

export const reviewListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sort: publicReviewSortSchema.default("newest"),
  verifiedOnly: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true"),
});

export const adminReviewQuerySchema = reviewListQuerySchema.extend({
  status: reviewStatusSchema.optional(),
  productId: z.string().min(1).optional(),
});

export const updateReviewStatusSchema = z.object({
  status: reviewStatusSchema,
}).strict();

export const updateAdminReviewSchema = reviewContentSchema;

export const createReviewReportSchema = z.object({
  reason: z.string().trim().min(5).max(1000),
}).strict();

export const reviewReportStatusSchema = z.enum([
  "PENDING",
  "REVIEWED",
  "DISMISSED",
]);

export const adminReviewReportQuerySchema = reviewListQuerySchema.extend({
  status: reviewReportStatusSchema.optional(),
});

export const updateReviewReportStatusSchema = z.object({
  status: z.enum(["REVIEWED", "DISMISSED"]),
}).strict();