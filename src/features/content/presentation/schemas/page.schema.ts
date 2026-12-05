import { z } from "zod";

const pageFields = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(160),
  content: z.string().min(1),
  metaTitle: z.string().trim().max(200).nullable().optional(),
  metaDescription: z.string().trim().max(500).nullable().optional(),
  isPublished: z.boolean().optional(),
});

export const createPageSchema = pageFields;

export const updatePageSchema = pageFields
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export type CreatePageSchemaInput = z.infer<typeof createPageSchema>;
export type UpdatePageSchemaInput = z.infer<typeof updatePageSchema>;
