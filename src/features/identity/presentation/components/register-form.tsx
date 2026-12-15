"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  registerSchema,
  type RegisterInput,
} from "@/features/identity/presentation/schemas/auth.schema";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type RegisterFormProps = {
  callbackUrl: string;
};

export function RegisterForm({ callbackUrl }: RegisterFormProps) {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.message || "ثبت‌نام انجام نشد. لطفاً دوباره تلاش کنید.");
        return;
      }

      toast.success("حساب کاربری شما با موفقیت ایجاد شد.");

      router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    } catch {
      toast.error("مشکلی پیش آمد. لطفاً دوباره تلاش کنید.");
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="w-full space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">نام و نام خانوادگی</Label>
        <Input
          id="name"
          placeholder="نام و نام خانوادگی خود را وارد کنید."
          {...register("name")}
          aria-invalid={!!errors.name}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">آدرس ایمیل</Label>
        <Input
          id="email"
          type="email"
          dir="ltr"
          placeholder="you@example.com"
          {...register("email")}
          aria-invalid={!!errors.email}
          className="text-left"
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">رمز عبور</Label>
        <Input
          id="password"
          type="password"
          dir="ltr"
          placeholder="رمز عبور باید حداقل ۸ کاراکتر باشد."
          {...register("password")}
          aria-invalid={!!errors.password}
          className="text-right"
        />
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">تکرار رمز عبور</Label>
        <Input
          id="confirmPassword"
          type="password"
          dir="ltr"
          placeholder="رمز عبور را دوباره وارد کنید"
          {...register("confirmPassword")}
          aria-invalid={!!errors.confirmPassword}
          className="text-right"
        />
        {errors.confirmPassword && (
          <p className="text-sm text-destructive">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "لطفاً صبر کنید..." : "ایجاد حساب کاربری"}
      </Button>
    </form>
  );
}
