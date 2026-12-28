import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(1, "این فیلد اجباری است.").min(2, "نام محصول باید حداقل ۲ کاراکتر باشد.").max(150, "نام محصول نمی‌تواند بیشتر از ۱۵۰ کاراکتر باشد."),
  slug: z.string().trim().min(1, "این فیلد اجباری است.").min(2, "اسلاگ باید حداقل ۲ کاراکتر باشد.").max(180, "اسلاگ نمی‌تواند بیشتر از ۱۸۰ کاراکتر باشد."),
  description: z.string().trim().nullable().optional(),
  preparationMinDays: z.number().int().min(0).max(90).default(1),
  preparationMaxDays: z.number().int().min(0).max(90).default(2),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  categoryId: z.string().min(1, "این فیلد اجباری است."),
  brandId: z.string().nullable().optional(),
  badges: z.array(z.enum(["NEW", "BEST_SELLER", "FEATURED"])).default([]),
});

export const updateProductSchema = createProductSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "حداقل یک فیلد برای ویرایش باید ارسال شود.",
  )
  .refine(
    (data) =>
      data.preparationMinDays === undefined ||
      data.preparationMaxDays === undefined ||
      data.preparationMinDays <= data.preparationMaxDays,
    {
      message: "حداقل زمان آماده‌سازی نمی‌تواند بیشتر از حداکثر باشد.",
      path: ["preparationMaxDays"],
    },
  );

const booleanQuerySchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const productFiltersSchema = z
  .object({
    search: z.string().trim().optional(),
    categoryId: z.string().optional(),
    brandId: z.string().optional(),
    status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),

    minPrice: z.coerce.number().int().min(0).optional(),
    maxPrice: z.coerce.number().int().min(0).optional(),

    attributeValueIds: z
      .string()
      .optional()
      .transform((value) =>
        value
          ? value.split(",").map((id) => id.trim()).filter(Boolean)
          : [],
      ),

    inStock: booleanQuerySchema.optional(),

    sortBy: z
      .enum(["newest", "price_asc", "price_desc"])
      .default("newest"),

    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: "حداقل قیمت نمی‌تواند بیشتر از حداکثر قیمت باشد.",
      path: ["maxPrice"],
    },
  );

export type CreateProductSchemaInput = z.infer<typeof createProductSchema>;
export type UpdateProductSchemaInput = z.infer<typeof updateProductSchema>;
export type ProductFiltersSchemaInput = z.infer<typeof productFiltersSchema>;