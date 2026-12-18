"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { UserRound, Mail, CalendarDays, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { updateMyProfileSchema } from "../schemas/profile.schema";
import {
  useMyProfile,
  useUpdateMyProfile,
} from "../hooks/use-my-profile";

type ProfileFormValues = {
  name: string;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "درخواست با مشکل مواجه شد.";
}

export function MyProfilePageContent() {
  const { update: updateSession } = useSession();

  const {
    data: profile,
    isLoading,
    isError,
    error,
    refetch,
  } = useMyProfile();

  const updateMutation = useUpdateMyProfile();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(updateMyProfileSchema),
    defaultValues: { name: "" },
  });

  useEffect(() => {
    if (profile) {
      form.reset({ name: profile.name ?? "" });
    }
  }, [profile, form]);

  async function handleSave(values: ProfileFormValues) {
    try {
      const updatedProfile = await updateMutation.mutateAsync({
        name: values.name.trim(),
      });

      await updateSession({
        name: updatedProfile.name,
      });

      form.reset({ name: updatedProfile.name ?? "" });
      toast.success("اطلاعات حساب با موفقیت به‌روز شد.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (isLoading) {
    return (
      <div dir="rtl" className="rounded-2xl border border-brand-line bg-brand-ivory p-8 text-center text-sm text-brand-muted">
        در حال دریافت اطلاعات حساب...
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div dir="rtl" className="rounded-2xl border border-brand-line bg-brand-ivory p-8 text-center">
        <p className="text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => void refetch()}>
          تلاش دوباره
        </Button>
      </div>
    );
  }

  const createdAt = new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(profile.createdAt));

  return (
    <div dir="rtl" className="space-y-6">
      <section className="rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-xl bg-brand-cream text-brand-rose-gold">
            <UserRound className="size-6" />
          </span>
          <div>
            <h2 className="font-semibold text-brand-brown">اطلاعات شخصی</h2>
            <p className="mt-1 text-sm text-brand-muted">
              اطلاعات حساب کاربری خود را مشاهده و ویرایش کنید.
            </p>
          </div>
        </div>

        <form
          noValidate
          onSubmit={form.handleSubmit(handleSave)}
          className="mt-7 space-y-5"
        >
          <div className="space-y-2">
            <Label htmlFor="profile-name">نام و نام خانوادگی</Label>
            <Input
              id="profile-name"
              autoComplete="name"
              {...form.register("name")}
              aria-invalid={!!form.formState.errors.name}
            />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-email">ایمیل</Label>
            <div className="relative">
              <Mail className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-brand-muted" />
              <Input
                id="profile-email"
                value={profile.email}
                readOnly
                dir="ltr"
                className="pr-10 text-left"
              />
            </div>
            <p className="text-xs text-brand-muted">
              تغییر ایمیل از این بخش امکان‌پذیر نیست.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-brand-cream p-4">
              <div className="flex items-center gap-2 text-brand-rose-gold">
                <ShieldCheck className="size-4" />
                <span className="text-xs">نوع حساب</span>
              </div>
              <p className="mt-2 text-sm font-medium text-brand-brown">
                {profile.role === "ADMIN" ? "مدیر" : "مشتری"}
              </p>
            </div>

            <div className="rounded-xl bg-brand-cream p-4">
              <div className="flex items-center gap-2 text-brand-rose-gold">
                <CalendarDays className="size-4" />
                <span className="text-xs">تاریخ عضویت</span>
              </div>
              <p className="mt-2 text-sm font-medium text-brand-brown">
                {createdAt}
              </p>
            </div>
          </div>

          <div className="flex justify-end border-t border-brand-line pt-5">
            <Button
              type="submit"
              disabled={updateMutation.isPending || !form.formState.isDirty}
              className="rounded-full bg-brand-olive px-7 text-brand-ivory hover:bg-brand-olive-hover"
            >
              {updateMutation.isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}