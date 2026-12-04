import { z } from "zod";

export const postStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
]);

export const commentStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
]);

const slugSchema = z.string()
  .trim()
  .min(1)
  .max(180)
  .regex(/^[\p{L}\p{N}-]+$/u);

export const createPostSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: slugSchema,
  excerpt: z.string().trim().max(1000).optional(),
  content: z.string().trim().min(1),
  coverImage: z.string().url().optional(),
  status: postStatusSchema.default("DRAFT"),
  tagIds: z.array(z.string().min(1)).default([]),
}).strict();

export const updatePostSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  slug: slugSchema.optional(),
  excerpt: z.string().trim().max(1000).nullable().optional(),
  content: z.string().trim().min(1).optional(),
  coverImage: z.string().url().nullable().optional(),
  status: postStatusSchema.optional(),
  tagIds: z.array(z.string().min(1)).optional(),
}).strict();

export const postListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  tag: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export const adminPostListQuerySchema = postListQuerySchema.extend({
  status: postStatusSchema.optional(),
});

export const createTagSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: slugSchema,
}).strict();

export const updateTagSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  slug: slugSchema.optional(),
}).strict();

export const createCommentSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().max(254).optional(),
  content: z.string().trim().min(3).max(3000),
}).strict();

export const commentListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const adminCommentListQuerySchema = commentListQuerySchema.extend({
  status: commentStatusSchema.optional(),
  postId: z.string().min(1).optional(),
});

export const updateCommentStatusSchema = z.object({
  status: commentStatusSchema,
}).strict();