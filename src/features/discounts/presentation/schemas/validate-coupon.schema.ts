import { z } from "zod";

export const validateCouponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3).max(50),
});

export type ValidateCouponSchemaInput = z.infer<
  typeof validateCouponSchema
>;