import { z } from "zod";

export const postStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
]);

export const commentStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
]);

const slugSchema = z.string()
  .trim()
  .min(1, "اسلاگ الزامی است.")
  .max(180, "اسلاگ نمی‌تواند بیشتر از ۱۸۰ کاراکتر باشد.")
  .regex(
    /^[\p{L}\p{N}-]+$/u,
    "اسلاگ فقط می‌تواند شامل حروف، اعداد و خط تیره باشد.",
  );

export const createPostSchema = z.object({
  title: z.string().trim()
    .min(1, "عنوان مطلب الزامی است.")
    .min(3, "عنوان مطلب باید حداقل ۳ کاراکتر باشد.")
    .max(200, "عنوان مطلب نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد."),

  slug: slugSchema,

  excerpt: z.string().trim()
    .max(1000, "خلاصه مطلب نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد.")
    .optional(),

  content: z.string().trim()
    .min(1, "محتوای مطلب الزامی است."),

  coverImage: z.string()
    .url("آدرس تصویر معتبر نیست.")
    .optional(),
  mediaId: z.string().trim().min(1).optional(),

  status: postStatusSchema.default("DRAFT"),

  tagIds: z.array(
    z.string().min(1, "شناسه برچسب معتبر نیست."),
  ).default([]),
}).strict();

export const updatePostSchema = z.object({
  title: z.string().trim()
    .min(1, "عنوان مطلب الزامی است.")
    .min(3, "عنوان مطلب باید حداقل ۳ کاراکتر باشد.")
    .max(200, "عنوان مطلب نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد.")
    .optional(),

  slug: slugSchema.optional(),

  excerpt: z.string().trim()
    .max(1000, "خلاصه مطلب نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد.")
    .nullable()
    .optional(),

  content: z.string().trim()
    .min(1, "محتوای مطلب الزامی است.")
    .optional(),

  coverImage: z.string()
    .url("آدرس تصویر معتبر نیست.")
    .nullable()
    .optional(),
  mediaId: z.string().trim().min(1).nullable().optional(),

  status: postStatusSchema.optional(),

  tagIds: z.array(
    z.string().min(1, "شناسه برچسب معتبر نیست."),
  ).optional(),
}).strict();

export const postListQuerySchema = z.object({
  page: z.coerce.number()
    .int("شماره صفحه باید عدد صحیح باشد.")
    .min(1, "شماره صفحه باید حداقل ۱ باشد.")
    .default(1),

  limit: z.coerce.number()
    .int("تعداد مطالب باید عدد صحیح باشد.")
    .min(1, "تعداد مطالب باید حداقل ۱ باشد.")
    .max(50, "تعداد مطالب نمی‌تواند بیشتر از ۵۰ باشد.")
    .default(10),

  tag: z.string().trim()
    .min(1, "شناسه برچسب معتبر نیست.")
    .optional(),

  search: z.string().trim()
    .min(1, "عبارت جستجو نمی‌تواند خالی باشد.")
    .max(100, "عبارت جستجو نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.")
    .optional(),
});

export const adminPostListQuerySchema = postListQuerySchema.extend({
  status: postStatusSchema.optional(),
});

export const createTagSchema = z.object({
  name: z.string().trim()
    .min(1, "نام برچسب الزامی است.")
    .min(2, "نام برچسب باید حداقل ۲ کاراکتر باشد.")
    .max(80, "نام برچسب نمی‌تواند بیشتر از ۸۰ کاراکتر باشد."),

  slug: slugSchema,
}).strict();

export const updateTagSchema = z.object({
  name: z.string().trim()
    .min(1, "نام برچسب الزامی است.")
    .min(2, "نام برچسب باید حداقل ۲ کاراکتر باشد.")
    .max(80, "نام برچسب نمی‌تواند بیشتر از ۸۰ کاراکتر باشد.")
    .optional(),

  slug: slugSchema.optional(),
}).strict();

export const createCommentSchema = z.object({
  name: z.string().trim()
    .min(1, "نام نمی‌تواند خالی باشد.")
    .min(2, "نام باید حداقل ۲ کاراکتر باشد.")
    .max(100, "نام نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.")
    .optional(),

  email: z.string().trim()
    .email("فرمت ایمیل معتبر نیست.")
    .max(254, "ایمیل نمی‌تواند بیشتر از ۲۵۴ کاراکتر باشد.")
    .optional(),

  content: z.string().trim()
    .min(1, "متن دیدگاه الزامی است.")
    .min(3, "متن دیدگاه باید حداقل ۳ کاراکتر باشد.")
    .max(3000, "متن دیدگاه نمی‌تواند بیشتر از ۳۰۰۰ کاراکتر باشد."),
}).strict();

export const commentListQuerySchema = z.object({
  page: z.coerce.number()
    .int("شماره صفحه باید عدد صحیح باشد.")
    .min(1, "شماره صفحه باید حداقل ۱ باشد.")
    .default(1),

  limit: z.coerce.number()
    .int("تعداد دیدگاه‌ها باید عدد صحیح باشد.")
    .min(1, "تعداد دیدگاه‌ها باید حداقل ۱ باشد.")
    .max(50, "تعداد دیدگاه‌ها نمی‌تواند بیشتر از ۵۰ باشد.")
    .default(10),
});

export const adminCommentListQuerySchema = commentListQuerySchema.extend({
  status: commentStatusSchema.optional(),
  postId: z.string()
    .min(1, "شناسه مطلب الزامی است.")
    .optional(),
});

export const updateCommentStatusSchema = z.object({
  status: commentStatusSchema,
}).strict();
