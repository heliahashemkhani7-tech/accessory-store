"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  createContactMessageSchema,
} from "@/features/contact/presentation/schemas/contact-message.schema";

import type { z } from "zod";

type ContactFormInput = z.infer<typeof createContactMessageSchema>;

const defaultValues: ContactFormInput = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const fieldClassName =
  "h-12 rounded-xl border-brand-line bg-brand-ivory/30 px-4 text-sm shadow-none transition placeholder:text-muted-foreground/70 focus-visible:border-brand-rose-gold focus-visible:ring-brand-rose-gold/20";

export function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(createContactMessageSchema),
    defaultValues,
  });

  async function onSubmit(data: ContactFormInput) {
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          phone: data.phone?.trim() || null,
        }),
      });

      let result: { message?: string } = {};

      try {
        result = await response.json();
      } catch {
        // Keep the fallback message if the response is not JSON.
      }

      if (!response.ok) {
        toast.error(
          result.message || "ارسال پیام با مشکل مواجه شد. لطفاً دوباره تلاش کنید.",
        );
        return;
      }

      toast.success("پیام شما با موفقیت ثبت شد. از همراهی شما سپاسگزاریم.");
      reset(defaultValues);
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2.5">
          <Label htmlFor="contact-name">نام و نام خانوادگی</Label>
          <Input
            id="contact-name"
            placeholder="نام خود را وارد کنید"
            className={fieldClassName}
            {...register("name")}
            aria-invalid={!!errors.name}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2.5">
          <Label htmlFor="contact-email">آدرس ایمیل</Label>
          <Input
            id="contact-email"
            type="email"
            dir="ltr"
            placeholder="you@example.com"
            className={`${fieldClassName} text-left`}
            {...register("email")}
            aria-invalid={!!errors.email}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2.5">
          <Label htmlFor="contact-phone">
            شماره تماس
            <span className="mr-1 text-xs font-normal text-muted-foreground">
              (اختیاری)
            </span>
          </Label>
          <Input
            id="contact-phone"
            type="tel"
            dir="ltr"
            inputMode="tel"
            placeholder="شماره تماس شما"
            className={`${fieldClassName} text-left`}
            {...register("phone")}
            aria-invalid={!!errors.phone}
          />
          {errors.phone && (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          )}
        </div>

        <div className="space-y-2.5">
          <Label htmlFor="contact-subject">موضوع پیام</Label>
          <Input
            id="contact-subject"
            placeholder="موضوع پیام خود را بنویسید"
            className={fieldClassName}
            {...register("subject")}
            aria-invalid={!!errors.subject}
          />
          {errors.subject && (
            <p className="text-xs text-destructive">{errors.subject.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2.5">
        <Label htmlFor="contact-message">متن پیام</Label>
        <textarea
          id="contact-message"
          rows={6}
          placeholder="چطور می‌توانیم به شما کمک کنیم؟"
          {...register("message")}
          aria-invalid={!!errors.message}
          className="w-full resize-y rounded-xl border border-brand-line bg-brand-ivory/30 px-4 py-3 text-sm leading-8 outline-none transition placeholder:text-muted-foreground/70 focus-visible:border-brand-rose-gold focus-visible:ring-3 focus-visible:ring-brand-rose-gold/20 aria-invalid:border-destructive"
        />
        {errors.message && (
          <p className="text-xs text-destructive">{errors.message.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-4 border-t border-brand-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-7 text-muted-foreground">
          پیام شما پس از ثبت، برای بررسی در اختیار تیم GEMMA قرار می‌گیرد.
        </p>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="min-h-12 shrink-0 rounded-full bg-brand-rose-gold px-8 text-white shadow-sm shadow-brand-rose-gold/20 transition hover:bg-brand-rose-gold/90"
        >
          {isSubmitting ? (
            "در حال ارسال..."
          ) : (
            <>
              <Send className="size-4" />
              ارسال پیام
            </>
          )}
        </Button>
      </div>
    </form>
  );
}