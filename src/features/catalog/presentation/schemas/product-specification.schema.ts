import { z } from "zod";

export const productSpecificationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "نام مشخصه الزامی است.")
    .max(100, "نام مشخصه نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد."),
  value: z
    .string()
    .trim()
    .min(1, "مقدار مشخصه الزامی است.")
    .max(1000, "مقدار مشخصه نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد."),
  sortOrder: z.number().int().min(0).default(0),
});

export const replaceProductSpecificationsSchema = z
  .object({
    specifications: z
      .array(productSpecificationSchema)
      .max(50, "حداکثر ۵۰ مشخصه برای هر محصول مجاز است."),
  })
  .superRefine(({ specifications }, context) => {
    const names = specifications.map((item) =>
      item.name.toLocaleLowerCase("fa").trim(),
    );

    if (new Set(names).size !== names.length) {
      context.addIssue({
        code: "custom",
        path: ["specifications"],
        message: "نام مشخصات نباید تکراری باشد.",
      });
    }
  });

export type ReplaceProductSpecificationsInput = z.infer<
  typeof replaceProductSpecificationsSchema
>;