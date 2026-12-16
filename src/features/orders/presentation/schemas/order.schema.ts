import { z } from "zod";

export const createOrderSchema = z.object({
  shippingMethodId: z
    .string({ error: "روش ارسال معتبر نیست." })
    .trim()
    .min(1, { error: "انتخاب روش ارسال الزامی است." }),
  shippingFullName: z
    .string({ error: "نام گیرنده معتبر نیست." })
    .trim()
    .min(2, { error: "نام گیرنده باید حداقل ۲ کاراکتر باشد." })
    .max(150, { error: "نام گیرنده نباید بیشتر از ۱۵۰ کاراکتر باشد." }),
  shippingPhone: z
    .string({ error: "شماره تماس معتبر نیست." })
    .trim()
    .min(8, { error: "شماره تماس باید حداقل ۸ کاراکتر باشد." })
    .max(20, { error: "شماره تماس نباید بیشتر از ۲۰ کاراکتر باشد." }),
  shippingProvince: z
    .string({ error: "نام استان معتبر نیست." })
    .trim()
    .min(2, { error: "نام استان باید حداقل ۲ کاراکتر باشد." })
    .max(100, { error: "نام استان نباید بیشتر از ۱۰۰ کاراکتر باشد." }),
  shippingCity: z
    .string({ error: "نام شهر معتبر نیست." })
    .trim()
    .min(2, { error: "نام شهر باید حداقل ۲ کاراکتر باشد." })
    .max(100, { error: "نام شهر نباید بیشتر از ۱۰۰ کاراکتر باشد." }),
  shippingAddress: z
    .string({ error: "آدرس ارسال معتبر نیست." })
    .trim()
    .min(5, { error: "آدرس باید حداقل ۵ کاراکتر باشد." })
    .max(2000, { error: "آدرس نباید بیشتر از ۲۰۰۰ کاراکتر باشد." }),
  shippingPostalCode: z
    .string({ error: "کد پستی معتبر نیست." })
    .trim()
    .max(20, { error: "کد پستی نباید بیشتر از ۲۰ کاراکتر باشد." })
    .optional()
    .nullable(),
  note: z
    .string({ error: "توضیحات سفارش معتبر نیست." })
    .trim()
    .max(2000, { error: "توضیحات سفارش نباید بیشتر از ۲۰۰۰ کاراکتر باشد." })
    .optional()
    .nullable(),
  couponCode: z
    .string({ error: "کد تخفیف معتبر نیست." })
    .trim()
    .toUpperCase()
    .min(3, { error: "کد تخفیف باید حداقل ۳ کاراکتر باشد." })
    .max(50, { error: "کد تخفیف نباید بیشتر از ۵۰ کاراکتر باشد." })
    .optional()
    .nullable(),
});

export const orderIdSchema = z.object({
  orderId: z
    .string({ error: "شناسه سفارش معتبر نیست." })
    .trim()
    .min(1, { error: "شناسه سفارش الزامی است." }),
});

export const orderStatusSchema = z.object({
  status: z.enum(
    ["PENDING", "CONFIRMED", "PROCESSING", "CANCELLED", "REFUNDED"],
    { error: "وضعیت سفارش معتبر نیست." },
  ),
});

export const orderQuerySchema = z.object({
  page: z.coerce
    .number({ error: "شماره صفحه باید عدد باشد." })
    .int({ error: "شماره صفحه باید عدد صحیح باشد." })
    .min(1, { error: "شماره صفحه باید حداقل ۱ باشد." })
    .default(1),
  limit: z.coerce
    .number({ error: "تعداد موارد باید عدد باشد." })
    .int({ error: "تعداد موارد باید عدد صحیح باشد." })
    .min(1, { error: "تعداد موارد باید حداقل ۱ باشد." })
    .max(100, { error: "تعداد موارد نباید بیشتر از ۱۰۰ باشد." })
    .default(10),
  status: z
    .enum(
      [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
        "REFUNDED",
      ],
      { error: "وضعیت فیلتر سفارش معتبر نیست." },
    )
    .optional(),
  statuses: z
    .string()
    .transform((value) => value.split(","))
    .pipe(
      z.array(
        z.enum([
          "PENDING",
          "CONFIRMED",
          "PROCESSING",
          "SHIPPED",
          "DELIVERED",
          "CANCELLED",
          "REFUNDED",
        ]),
      ).min(1).max(7),
    )
    .optional(),  search: z
    .string({ error: "عبارت جست‌وجو معتبر نیست." })
    .trim()
    .max(100, { error: "عبارت جست‌وجو نباید بیشتر از ۱۰۰ کاراکتر باشد." })
    .optional(),
});

export type CreateOrderSchemaInput = z.infer<typeof createOrderSchema>;