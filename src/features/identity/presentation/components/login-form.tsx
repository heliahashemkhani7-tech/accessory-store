"use client";

import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  loginSchema,
  type LoginInput,
} from "@/features/identity/presentation/schemas/auth.schema";
import {
  completeGuestCommerceMerge,
  prepareGuestCommerceMerge,
} from "@/shared/storage/guest-commerce-storage";

type LoginFormProps = {
  callbackUrl: string;
};

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
        callbackUrl,
      });

      if (!result || result.error) {
        toast.error("ایمیل یا رمز عبور صحیح نیست.");
        return;
      }

      try {
        const snapshot = prepareGuestCommerceMerge();

        if (snapshot) {
          const response = await fetch("/api/guest-commerce/merge", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(snapshot),
          });

          if (!response.ok) {
            let message = "انتقال اطلاعات مهمان انجام نشد.";

            try {
              const body = await response.json();
              if (typeof body.message === "string") {
                message = body.message;
              }
            } catch {
              // Keep the default message when the response is not JSON.
            }

            toast.error(
              `${message} اطلاعات مهمان در این مرورگر حفظ شده‌اند.`,
            );
          } else {
            completeGuestCommerceMerge(snapshot.operationId);
            toast.success("سبد خرید و علاقه‌مندی‌های مهمان منتقل شدند.");
          }
        }
      } catch {
        toast.error(
          "ورود موفق بود، اما انتقال اطلاعات مهمان انجام نشد. اطلاعات مهمان در مرورگر حفظ شده‌اند و می‌توانید بعداً دوباره تلاش کنید.",
        );
      }

      await queryClient.invalidateQueries({
        queryKey: ["cart", "account"],
      });
      toast.success("با موفقیت وارد حساب کاربری شدید.");

      router.push(result.url || callbackUrl);
      router.refresh();
    } catch {
      toast.error("مشکلی پیش آمد. لطفاً دوباره تلاش کنید.");
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="w-full space-y-5"
    >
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
          placeholder="رمز عبور خود را وارد کنید"
          {...register("password")}
          aria-invalid={!!errors.password}
          className="text-right"
        />
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "لطفاً صبر کنید..." : "ورود به حساب کاربری"}
      </Button>
    </form>
  );
}