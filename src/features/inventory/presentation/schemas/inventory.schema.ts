import { z } from "zod";

export const inventoryVariantIdSchema = z.object({
  variantId: z.string().min(1, {
    error: "شناسه تنوع محصول الزامی است.",
  }),
});

export const inventoryChangeSchema = z.object({
  quantity: z.coerce
    .number({ error: "تعداد باید یک عدد معتبر باشد." })
    .int({ error: "تعداد باید عدد صحیح باشد." })
    .positive({ error: "تعداد باید بزرگ‌تر از صفر باشد." }),
  note: z.string().trim().max(2000, {
    error: "توضیحات نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد.",
  }).nullable().optional(),
  referenceId: z.string().trim().max(191, {
    error: "شناسه مرجع نمی‌تواند بیشتر از ۱۹۱ کاراکتر باشد.",
  }).nullable().optional(),
});

export const inventoryAdjustmentSchema = z.object({
  newQuantity: z.coerce
    .number({ error: "موجودی جدید باید یک عدد معتبر باشد." })
    .int({ error: "موجودی جدید باید عدد صحیح باشد." })
    .min(0, { error: "موجودی جدید نمی‌تواند منفی باشد." }),
  note: z.string().trim().max(2000, {
    error: "توضیحات نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد.",
  }).nullable().optional(),
  referenceId: z.string().trim().max(191, {
    error: "شناسه مرجع نمی‌تواند بیشتر از ۱۹۱ کاراکتر باشد.",
  }).nullable().optional(),
});

export const inventoryFiltersSchema = z.object({
  search: z.string().trim().optional(),
  lowStockOnly: z.enum(["true", "false"], {
    error: "مقدار فیلتر موجودی کم معتبر نیست.",
  }).optional().transform(
    (value) => value === "true",
  ),
  page: z.coerce
    .number({ error: "شماره صفحه باید عدد معتبر باشد." })
    .int({ error: "شماره صفحه باید عدد صحیح باشد." })
    .min(1, { error: "شماره صفحه باید حداقل ۱ باشد." })
    .default(1),
  limit: z.coerce
    .number({ error: "تعداد نتایج باید عدد معتبر باشد." })
    .int({ error: "تعداد نتایج باید عدد صحیح باشد." })
    .min(1, { error: "تعداد نتایج باید حداقل ۱ باشد." })
    .max(100, { error: "تعداد نتایج نمی‌تواند بیشتر از ۱۰۰ باشد." })
    .default(10),
});

export const updateLowStockThresholdSchema = z.object({
  threshold: z.coerce
    .number({ error: "حد هشدار باید یک عدد معتبر باشد." })
    .int({ error: "حد هشدار باید عدد صحیح باشد." })
    .min(0, { error: "حد هشدار نمی‌تواند منفی باشد." }),
});

export type InventoryChangeSchemaInput = z.infer<
  typeof inventoryChangeSchema
>;
export type InventoryAdjustmentSchemaInput = z.infer<
  typeof inventoryAdjustmentSchema
>;