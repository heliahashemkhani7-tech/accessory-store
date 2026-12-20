import { z } from "zod";

export const contactMessageStatusSchema = z.enum([
  "NEW",
  "IN_PROGRESS",
  "ANSWERED",
  "CLOSED",
]);

export const createContactMessageSchema = z
  .object({
    name: z.string().trim().min(1, "وارد کردن نام الزامی است.").max(100, "نام نباید بیشتر از ۱۰۰ کاراکتر باشد."),
    email: z.string().trim().toLowerCase().email("آدرس ایمیل معتبر نیست.").max(254, "آدرس ایمیل بیش از حد طولانی است."),
    phone: z.string().trim().max(30, "شماره تماس بیش از حد طولانی است.").nullable().optional(),
    subject: z.string().trim().min(1, "وارد کردن موضوع الزامی است.").max(150, "موضوع نباید بیشتر از ۱۵۰ کاراکتر باشد."),
    message: z.string().trim().min(10, "متن پیام باید حداقل ۱۰ کاراکتر باشد.").max(10000, "متن پیام بیش از حد طولانی است."),
  })
  .strict();

export const updateContactMessageSchema = z
  .object({
    status: contactMessageStatusSchema.optional(),
    adminNote: z.string().trim().max(5000).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: "حداقل یک مورد برای ویرایش انتخاب کنید." });

export type CreateContactMessageSchemaInput = z.infer<
  typeof createContactMessageSchema
>;

export type UpdateContactMessageSchemaInput = z.infer<
  typeof updateContactMessageSchema
>;