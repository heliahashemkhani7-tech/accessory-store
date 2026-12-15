import { z } from "zod";

export const mergeGuestCommerceSchema = z.object({
  operationId: z.string().uuid("شناسه عملیات معتبر نیست."),
  cart: z
    .array(
      z.object({
        variantId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(100),
      }),
    )
    .max(200),
  wishlist: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
      }),
    )
    .max(200),
});

export type MergeGuestCommerceInput = z.infer<
  typeof mergeGuestCommerceSchema
>;