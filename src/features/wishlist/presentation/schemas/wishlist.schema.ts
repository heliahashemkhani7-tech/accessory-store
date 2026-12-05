import { z } from "zod";

export const addWishlistProductSchema = z.object({
  productId: z.string().trim().min(1),
});

export const wishlistItemIdSchema = z.object({
  itemId: z.string().trim().min(1),
});

export type AddWishlistProductSchemaInput = z.infer<
  typeof addWishlistProductSchema
>;