import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "وارد کردن ایمیل الزامی است.")
    .email("لطفاً یک آدرس ایمیل معتبر وارد کنید."),

  password: z.string().min(1, "وارد کردن رمز عبور الزامی است."),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "نام باید حداقل ۲ کاراکتر باشد."),

    email: z
      .string()
      .min(1, "وارد کردن ایمیل الزامی است.")
      .email("لطفاً یک آدرس ایمیل معتبر وارد کنید."),

    password: z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد."),

    confirmPassword: z.string().min(1, "لطفاً رمز عبور را تکرار کنید."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "رمز عبور و تکرار آن یکسان نیستند.",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;

export type RegisterInput = z.infer<typeof registerSchema>;