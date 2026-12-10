import { z } from "zod";

export const createAddressSchema = z.object({
  title: z.string().trim().max(50, "عنوان نمی‌تواند بیشتر از ۵۰ کاراکتر باشد.").nullable().optional(),

  fullName: z.string().trim()
    .min(1, "این فیلد اجباری است.")
    .min(2, "نام و نام خانوادگی باید حداقل ۲ کاراکتر باشد.")
    .max(100, "نام و نام خانوادگی نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد."),

  phone: z.string().trim()
    .min(1, "این فیلد اجباری است.")
    .min(8, "شماره تلفن باید حداقل ۸ رقم باشد.")
    .max(15, "شماره تلفن نمی‌تواند بیشتر از ۱۵ رقم باشد."),

  province: z.string().trim()
    .min(1, "این فیلد اجباری است.")
    .min(2, "نام استان باید حداقل ۲ کاراکتر باشد.")
    .max(100, "نام استان بیش از حد طولانی است."),

  city: z.string().trim()
    .min(1, "این فیلد اجباری است.")
    .min(2, "نام شهر باید حداقل ۲ کاراکتر باشد.")
    .max(100, "نام شهر بیش از حد طولانی است."),

  address: z.string().trim()
    .min(1, "این فیلد اجباری است.")
    .min(5, "آدرس باید حداقل ۵ کاراکتر باشد.")
    .max(1000, "آدرس نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد."),

  postalCode: z.string().trim()
    .max(20, "کد پستی نمی‌تواند بیشتر از ۲۰ کاراکتر باشد.")
    .nullable().optional(),

  isDefault: z.boolean().optional(),
});

export const updateAddressSchema = z
  .object({
    title: z.string().trim().max(50, "عنوان نمی‌تواند بیشتر از ۵۰ کاراکتر باشد.").nullable().optional(),

    fullName: z.string().trim()
      .min(2, "نام و نام خانوادگی باید حداقل ۲ کاراکتر باشد.")
      .max(100, "نام و نام خانوادگی نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.")
      .optional(),

    phone: z.string().trim()
      .min(8, "شماره تلفن باید حداقل ۸ رقم باشد.")
      .max(15, "شماره تلفن نمی‌تواند بیشتر از ۱۵ رقم باشد.")
      .optional(),

    province: z.string().trim()
      .min(2, "نام استان باید حداقل ۲ کاراکتر باشد.")
      .max(100, "نام استان بیش از حد طولانی است.")
      .optional(),

    city: z.string().trim()
      .min(2, "نام شهر باید حداقل ۲ کاراکتر باشد.")
      .max(100, "نام شهر بیش از حد طولانی است.")
      .optional(),

    address: z.string().trim()
      .min(5, "آدرس باید حداقل ۵ کاراکتر باشد.")
      .max(1000, "آدرس نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد.")
      .optional(),

    postalCode: z.string().trim()
      .max(20, "کد پستی نمی‌تواند بیشتر از ۲۰ کاراکتر باشد.")
      .nullable().optional(),

    isDefault: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: "حداقل یک فیلد برای ویرایش باید ارسال شود." },
  );

export const addressIdSchema = z.object({
  addressId: z.string().trim().min(1, "شناسه آدرس الزامی است."),
});

export type CreateAddressSchemaInput = z.infer<
  typeof createAddressSchema
>;

export type UpdateAddressSchemaInput = z.infer<
  typeof updateAddressSchema
>;
