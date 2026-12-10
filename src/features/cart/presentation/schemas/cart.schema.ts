import { z } from "zod";

export const addCartItemSchema = z.object({
  variantId: z.string().trim().min(1, "شناسه محصول الزامی است."),
  quantity: z.coerce
    .number({ error: "تعداد باید یک عدد معتبر باشد." })
    .int("تعداد باید عدد صحیح باشد.")
    .min(1, "تعداد محصول باید حداقل ۱ باشد.")
    .max(100, "تعداد محصول نمی‌تواند بیشتر از ۱۰۰ باشد."),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce
    .number({ error: "تعداد باید یک عدد معتبر باشد." })
    .int("تعداد باید عدد صحیح باشد.")
    .min(1, "تعداد محصول باید حداقل ۱ باشد.")
    .max(100, "تعداد محصول نمی‌تواند بیشتر از ۱۰۰ باشد."),
});

export const cartItemIdSchema = z.object({
  itemId: z.string().trim().min(1, "شناسه محصول در سبد خرید الزامی است."),
});

export type AddCartItemSchemaInput = z.infer<typeof addCartItemSchema>;

export type UpdateCartItemSchemaInput = z.infer<typeof updateCartItemSchema>;
