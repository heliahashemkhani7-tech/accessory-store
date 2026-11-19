import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(180),
  description: z.string().trim().nullable().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  categoryId: z.string().min(1),
  brandId: z.string().nullable().optional(),
});

export const updateProductSchema = createProductSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "حداقل یک فیلد برای ویرایش باید ارسال شود.",
  );

export const productFiltersSchema = z.object({
  search: z.string().trim().optional(),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type CreateProductSchemaInput = z.infer<typeof createProductSchema>;

export type UpdateProductSchemaInput = z.infer<typeof updateProductSchema>;

export type ProductFiltersSchemaInput = z.infer<typeof productFiltersSchema>;
