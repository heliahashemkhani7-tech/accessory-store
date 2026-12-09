import { z } from "zod";

export const createProductImageSchema = z.object({
  fileId: z.string().trim().min(1),
  mediaId: z.string().trim().min(1),
  url: z.string().url(),
  thumbnailUrl: z.string().url().nullable().optional(),
  alt: z.string().trim().max(255).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isPrimary: z.boolean().optional(),
});

export const updateProductImageSchema = z
  .object({
    alt: z.string().trim().max(255).nullable().optional(),
    sortOrder: z.number().int().min(0).optional(),
    isPrimary: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

export const reorderProductImagesSchema = z.object({
  imageId: z.string().trim().min(1),
  targetImageId: z.string().trim().min(1),
}).refine((data) => data.imageId !== data.targetImageId, {
  message: "The selected images must be different.",
});

export type CreateProductImageSchemaInput = z.infer<
  typeof createProductImageSchema
>;

export type UpdateProductImageSchemaInput = z.infer<
  typeof updateProductImageSchema
>;
