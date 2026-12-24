import { z } from "zod";

export const storefrontProductFiltersSchema = z
  .object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    brandId: z.string().trim().optional(),
    minPrice: z.coerce.number().int().nonnegative().optional(),
    maxPrice: z.coerce.number().int().nonnegative().optional(),
    attributeValueIds: z
      .string()
      .optional()
      .transform((value) =>
        value
          ? [...new Set(value.split(",").map((id) => id.trim()).filter(Boolean))]
          : [],
      ),
    inStock: z
      .enum(["true", "false"])
      .optional()
      .transform((value) =>
        value === undefined ? undefined : value === "true",
      ),
    hasDiscount: z
      .enum(["true", "false"])
      .optional()
      .transform((value) =>
        value === undefined ? undefined : value === "true",
      ),
    sortBy: z
      .enum(["newest", "price_asc", "price_desc"])
      .default("newest"),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(48).default(12),
  })
  .refine(
    (filters) =>
      filters.minPrice === undefined ||
      filters.maxPrice === undefined ||
      filters.minPrice <= filters.maxPrice,
    {
      message: "حداقل قیمت نمی‌تواند بیشتر از حداکثر قیمت باشد.",
      path: ["minPrice"],
    },
  )
  .refine(
    (filters) =>
      filters.attributeValueIds.length === 0 || Boolean(filters.category),
    {
      message: "برای فیلتر ویژگی‌ها، انتخاب دسته‌بندی الزامی است.",
      path: ["category"],
    },
  );

export type StorefrontProductFilters = z.infer<
  typeof storefrontProductFiltersSchema
>;