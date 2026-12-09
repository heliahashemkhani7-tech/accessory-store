import { z } from "zod";

export const createBrandSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).nullable().optional(),
  logo: z.string().trim().url().nullable().optional(),
  mediaId: z.string().trim().min(1).nullable().optional(),
  website: z.string().trim().url().nullable().optional(),
  isActive: z.boolean().optional(),
  categoryIds: z.array(z.string().min(1)).optional(),
});

export const updateBrandSchema = createBrandSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export type CreateBrandSchemaInput = z.infer<typeof createBrandSchema>;
export type UpdateBrandSchemaInput = z.infer<typeof updateBrandSchema>;
