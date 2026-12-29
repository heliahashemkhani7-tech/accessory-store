import { z } from "zod";

const guideColumnSchema = z.object({
  key: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(100),
  unit: z.string().trim().max(30).nullable().optional(),
});

const guideRowSchema = z.record(z.string(), z.string().trim().max(300));

export const categorySizeGuideSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).nullable().optional(),
  instructions: z.string().trim().max(5000).nullable().optional(),
  imageUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  columns: z.array(guideColumnSchema).max(20),
  rows: z.array(guideRowSchema).max(200),
}).superRefine((data, ctx) => {
  const keys = data.columns.map((column) => column.key);
  if (new Set(keys).size !== keys.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "کلید ستون‌ها نباید تکراری باشد.",
      path: ["columns"],
    });
  }

  if (data.columns.length === 0 && data.rows.length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "برای جدول، حداقل یک ستون تعریف کنید.",
      path: ["columns"],
    });
  }

  for (const [index, row] of data.rows.entries()) {
    for (const key of keys) {
      if (!(key in row)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `مقدار ستون ${key} در ردیف ${index + 1} وجود ندارد.`,
          path: ["rows", index],
        });
      }
    }
  }
});

export type CategorySizeGuideInput = z.infer<typeof categorySizeGuideSchema>;