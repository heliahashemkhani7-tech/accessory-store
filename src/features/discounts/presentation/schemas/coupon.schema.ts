import { z } from "zod";

export const createCouponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3).max(50),
  isActive: z.boolean().optional(),
});

export const updateCouponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3).max(50).optional(),
  isActive: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "حداقل یک فیلد برای ویرایش باید ارسال شود.",
});

export type CreateCouponSchemaInput = z.infer<typeof createCouponSchema>;
export type UpdateCouponSchemaInput = z.infer<typeof updateCouponSchema>;