import { z } from "zod";

export const addCartItemSchema = z.object({
  variantId: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).max(100),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(100),
});

export const cartItemIdSchema = z.object({
  itemId: z.string().trim().min(1),
});

export type AddCartItemSchemaInput = z.infer<typeof addCartItemSchema>;

export type UpdateCartItemSchemaInput = z.infer<typeof updateCartItemSchema>;
