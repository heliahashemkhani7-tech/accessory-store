import { z } from "zod";

const bannerFields = z.object({
  title: z.string().trim().max(120).nullable().optional(),
  subtitle: z.string().trim().max(250).nullable().optional(),
  image: z.string().trim().min(1, "تصویر بنر الزامی است.").url("آدرس تصویر معتبر نیست."),
  mediaId: z.string().trim().min(1).nullable().optional(),
  link: z.string().trim().max(2048).nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
  startsAt: z.coerce.date().nullable().optional(),
  endsAt: z.coerce.date().nullable().optional(),
});

export const createBannerSchema = bannerFields.extend({
  mediaId: z.string().trim().min(1),
}).refine(
  (data) =>
    !data.startsAt ||
    !data.endsAt ||
    data.endsAt >= data.startsAt,
  {
    message: "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.",
    path: ["endsAt"],
  },
);

export const updateBannerSchema = bannerFields
  .partial()
  .refine((data) => Object.keys(data).length > 0)
  .refine(
    (data) =>
      !data.startsAt ||
      !data.endsAt ||
      data.endsAt >= data.startsAt,
    {
      message: "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.",
      path: ["endsAt"],
    },
  );

export type CreateBannerSchemaInput = z.infer<typeof createBannerSchema>;
export type UpdateBannerSchemaInput = z.infer<typeof updateBannerSchema>;
