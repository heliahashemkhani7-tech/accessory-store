import { z } from "zod";

const variantObjectSchema = z.object({
  sku: z.string().trim().min(2).max(100),
  name: z.string().trim().nullable().optional(),
  price: z.coerce.number().int().positive(),
  compareAtPrice: z.coerce.number().int().positive().nullable().optional(),
  isActive: z.boolean().optional(),
  attributeValueIds: z.array(z.string().min(1)).default([]),
});

function validateVariant(
  data: {
    price?: number;
    compareAtPrice?: number | null;
    attributeValueIds?: string[];
  },
  ctx: z.RefinementCtx
) {
  if (
    data.price !== undefined &&
    data.compareAtPrice != null &&
    data.compareAtPrice < data.price
  ) {
    ctx.addIssue({
      code: "custom",
      message: "Compare-at price cannot be lower than the selling price.",
      path: ["compareAtPrice"],
    });
  }

  if (data.attributeValueIds) {
    const ids = data.attributeValueIds;

    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: "custom",
        message: "Duplicate attribute values are not allowed.",
        path: ["attributeValueIds"],
      });
    }
  }
}

export const createVariantSchema = variantObjectSchema
  .extend({
    productId: z.string().min(1),
  })
  .superRefine(validateVariant);

export const updateVariantSchema = variantObjectSchema
  .partial()
  .superRefine((data, ctx) => {
    if (Object.keys(data).length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "At least one field must be provided.",
      });
    }

    validateVariant(data, ctx);
  });

export type CreateVariantSchemaInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantSchemaInput = z.infer<typeof updateVariantSchema>;