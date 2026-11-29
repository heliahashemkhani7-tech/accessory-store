import { z } from "zod";

const discountBaseSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().nullable().optional(),
  type: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]),
  value: z.coerce.number().positive(),
  minOrderAmount: z.coerce.number().nonnegative().nullable().optional(),
  maxDiscountAmount: z.coerce.number().nonnegative().nullable().optional(),
  usageLimit: z.coerce.number().int().positive().nullable().optional(),
  perUserLimit: z.coerce.number().int().positive().nullable().optional(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  isActive: z.boolean().optional(),
});

export const createDiscountSchema = discountBaseSchema.refine(
  (data) => data.endsAt > data.startsAt,
  {
    message: "تاریخ پایان تخفیف باید بعد از تاریخ شروع باشد.",
    path: ["endsAt"],
  },
).refine(
  (data) => data.type !== "PERCENTAGE" || data.value <= 100,
  {
    message: "درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد.",
    path: ["value"],
  },
);

export const updateDiscountSchema = discountBaseSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "حداقل یک فیلد برای ویرایش باید ارسال شود.",
  });

export const discountFiltersSchema = z.object({
  search: z.string().trim().optional(),
  type: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]).optional(),
  isActive: z.enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type CreateDiscountSchemaInput = z.infer<typeof createDiscountSchema>;
export type UpdateDiscountSchemaInput = z.infer<typeof updateDiscountSchema>;
export type DiscountFiltersSchemaInput = z.infer<typeof discountFiltersSchema>;