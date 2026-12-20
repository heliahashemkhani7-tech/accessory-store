import { z } from "zod";

const variantObjectSchema = z.object({
  sku: z.string().trim().min(2).max(100),
  name: z.string().trim().nullable().optional(),
  price: z.coerce.number().int().positive(),
  compareAtPrice: z.coerce.number().int().positive().nullable().optional(),
  discountPrice: z.coerce.number().int().positive().nullable().optional(),
  discountStartsAt: z.coerce.date().nullable().optional(),
  discountEndsAt: z.coerce.date().nullable().optional(),
  discountIsActive: z.boolean().optional(),
  isActive: z.boolean().optional(),
  attributeValueIds: z.array(z.string().min(1)).default([]),
});

type VariantValidationData = {
  price?: number;
  compareAtPrice?: number | null;
  discountPrice?: number | null;
  discountStartsAt?: Date | null;
  discountEndsAt?: Date | null;
  discountIsActive?: boolean;
  attributeValueIds?: string[];
};

function validateVariant(data: VariantValidationData, ctx: z.RefinementCtx) {
  if (
    data.price !== undefined &&
    data.compareAtPrice != null &&
    data.compareAtPrice < data.price
  ) {
    ctx.addIssue({
      code: "custom",
      message: "قیمت قبل از تخفیف نمی‌تواند کمتر از قیمت فروش باشد.",
      path: ["compareAtPrice"],
    });
  }

  if (
    data.price !== undefined &&
    data.discountPrice != null &&
    data.discountPrice >= data.price
  ) {
    ctx.addIssue({
      code: "custom",
      message: "قیمت تخفیف‌خورده باید کمتر از قیمت اصلی باشد.",
      path: ["discountPrice"],
    });
  }

  if (
    data.discountStartsAt &&
    data.discountEndsAt &&
    data.discountEndsAt <= data.discountStartsAt
  ) {
    ctx.addIssue({
      code: "custom",
      message: "تاریخ پایان تخفیف باید بعد از تاریخ شروع باشد.",
      path: ["discountEndsAt"],
    });
  }

  if (data.discountIsActive === true) {
    if (data.discountPrice == null) {
      ctx.addIssue({
        code: "custom",
        message: "هنگام فعال بودن تخفیف، وارد کردن قیمت با تخفیف الزامی است.",
        path: ["discountPrice"],
      });
    }

    if (!data.discountStartsAt) {
      ctx.addIssue({
        code: "custom",
        message: "وارد کردن تاریخ شروع تخفیف الزامی است.",
        path: ["discountStartsAt"],
      });
    }

    if (!data.discountEndsAt) {
      ctx.addIssue({
        code: "custom",
        message: "وارد کردن تاریخ پایان تخفیف الزامی است.",
        path: ["discountEndsAt"],
      });
    }
  }

  if (data.attributeValueIds) {
    const ids = data.attributeValueIds;

    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: "custom",
        message: "مقادیر ویژگی‌ها نباید تکراری باشند.",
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
        message: "حداقل یک فیلد باید وارد شود.",
      });
    }

    validateVariant(data, ctx);
  });

export type CreateVariantSchemaInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantSchemaInput = z.infer<typeof updateVariantSchema>;
