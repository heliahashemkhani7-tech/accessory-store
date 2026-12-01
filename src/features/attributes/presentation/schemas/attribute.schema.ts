import { z } from "zod";

export const createAttributeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120),
  categoryIds: z.array(z.string().min(1)).optional(),
});

export const updateAttributeSchema = createAttributeSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export const createAttributeValueSchema = z.object({
  value: z.string().trim().min(1).max(100),
  slug: z.string().trim().min(1).max(120),
});

export const updateAttributeValueSchema = createAttributeValueSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0);
