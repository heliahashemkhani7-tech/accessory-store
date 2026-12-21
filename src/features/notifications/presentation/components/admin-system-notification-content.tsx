"use client";

import { useState } from "react";
import { BellRing, Megaphone, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCreateSystemNotification } from "../hooks/use-admin-system-notification";

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "ارسال اعلان با مشکل مواجه شد.";
}

export function AdminSystemNotificationContent() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [includeAdmins, setIncludeAdmins] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const createMutation = useCreateSystemNotification();

  async function handleSend() {
    try {
      const result = await createMutation.mutateAsync({
        title: title.trim(),
        message: message.trim(),
        includeAdmins,
      });

      toast.success(
        `اعلان برای ${result.recipientCount.toLocaleString("fa-IR")} حساب ثبت شد.`,
      );

      setTitle("");
      setMessage("");
      setIncludeAdmins(false);
      setConfirming(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <div className="mb-2 flex items-center gap-2 text-brand-muted">
          <BellRing className="size-4" />
          <span className="text-sm">مدیریت اعلان‌ها</span>
        </div>

        <h1 className="text-2xl font-semibold text-brand-brown">
          ارسال اعلان سیستمی
        </h1>

        <p className="mt-2 text-sm leading-6 text-brand-muted">
          پیام عمومی خود را بنویسید تا برای تمام مشتریان فروشگاه ارسال شود.
        </p>
      </div>

      <section className="rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-xl bg-brand-cream text-brand-rose-gold">
            <Megaphone className="size-6" />
          </span>

          <div>
            <h2 className="font-semibold text-brand-brown">
              محتوای اعلان
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              عنوان و متن پیام را وارد کنید.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="system-notification-title"
              className="text-sm font-medium text-brand-brown"
            >
              عنوان اعلان
            </label>

            <input
              id="system-notification-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setConfirming(false);
              }}
              maxLength={100}
              minLength={3}
              required
              disabled={createMutation.isPending}
              placeholder="عنوان اعلان را بنویسید"
              className="h-11 w-full rounded-lg border border-brand-line bg-background px-3 text-sm text-brand-brown outline-none transition focus:border-brand-rose-gold focus:ring-2 focus:ring-brand-rose-gold/20 disabled:opacity-60"
            />

            <p className="text-left text-xs text-brand-muted">
              {title.length.toLocaleString("fa-IR")} / ۱۰۰
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="system-notification-message"
              className="text-sm font-medium text-brand-brown"
            >
              متن اعلان
            </label>

            <textarea
              id="system-notification-message"
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                setConfirming(false);
              }}
              maxLength={2000}
              minLength={5}
              required
              rows={6}
              disabled={createMutation.isPending}
              placeholder="متن پیام خود را بنویسید..."
              className="w-full resize-y rounded-lg border border-brand-line bg-background px-3 py-3 text-sm leading-7 text-brand-brown outline-none transition focus:border-brand-rose-gold focus:ring-2 focus:ring-brand-rose-gold/20 disabled:opacity-60"
            />

            <p className="text-left text-xs text-brand-muted">
              {message.length.toLocaleString("fa-IR")} / ۲۰۰۰
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-brand-line bg-brand-cream/60 p-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-brand-brown">
              <BellRing className="ml-2 inline size-4 text-brand-rose-gold" />
              مخاطبان اعلان
            </p>
            <p className="mt-2 text-xs leading-6 text-brand-muted">
              اعلان به تمام حساب‌های مشتری ارسال می‌شود و مستقل از تنظیمات
              دریافت اعلان‌های تبلیغاتی است.
            </p>
          </div>

          <label
            htmlFor="include-admins"
            className="flex cursor-pointer items-center justify-between gap-4 border-t border-brand-line pt-4"
          >
            <span className="space-y-1">
              <span className="block text-sm font-medium text-brand-brown">
                ارسال برای مدیران هم
              </span>
              <span className="block text-xs leading-5 text-brand-muted">
                با فعال کردن این گزینه، مدیران فروشگاه هم اعلان را دریافت می‌کنند.
              </span>
            </span>

            <span className="relative inline-flex shrink-0 items-center">
              <input
                id="include-admins"
                type="checkbox"
                checked={includeAdmins}
                onChange={(event) => {
                  setIncludeAdmins(event.target.checked);
                  setConfirming(false);
                }}
                disabled={createMutation.isPending}
                className="peer sr-only"
              />
              <span className="h-6 w-11 rounded-full bg-brand-line transition-colors peer-checked:bg-brand-rose-gold peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-rose-gold peer-disabled:opacity-60" />
              <span className="pointer-events-none absolute right-0.5 size-5 rounded-full bg-white shadow-sm transition-transform peer-checked:-translate-x-5" />
            </span>
          </label>
        </div>

        {!confirming ? (
          <Button
            type="button"
            className="mt-6 w-full sm:w-auto"
            disabled={
              title.trim().length < 3 ||
              message.trim().length < 5 ||
              createMutation.isPending
            }
            onClick={() => setConfirming(true)}
          >
            <Send className="ml-2 size-4" />
            ادامه و تأیید ارسال
          </Button>
        ) : (
          <div className="mt-6 space-y-4 rounded-xl border border-brand-rose-gold/40 bg-brand-cream/60 p-4">
            <p className="text-sm font-medium text-brand-brown">
              آیا از ارسال این اعلان برای{" "}
              {includeAdmins ? "تمام مشتریان و مدیران" : "تمام مشتریان"}{" "}
              اطمینان دارید؟
            </p>

            <p className="text-xs leading-6 text-brand-muted">
              پس از ارسال، اعلان در حساب دریافت‌کنندگان ثبت می‌شود و امکان لغو
              گروهی آن وجود ندارد.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                disabled={createMutation.isPending}
                onClick={() => void handleSend()}
              >
                {createMutation.isPending ? "در حال ارسال..." : "تأیید و ارسال"}
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={createMutation.isPending}
                onClick={() => setConfirming(false)}
              >
                انصراف
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}