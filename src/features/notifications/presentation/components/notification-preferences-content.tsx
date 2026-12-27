"use client";

import { Bell, CreditCard, Package, Tag, Truck, Warehouse } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  type NotificationPreferences,
} from "../hooks/use-notifications";

const preferenceItems: {
  key: keyof NotificationPreferences;
  title: string;
  description: string;
  icon: typeof Package;
}[] = [
  {
    key: "orderUpdates",
    title: "به‌روزرسانی سفارش‌ها",
    description: "اطلاع از ثبت، تغییر وضعیت و لغو سفارش‌ها",
    icon: Package,
  },
  {
    key: "paymentUpdates",
    title: "اطلاع‌رسانی پرداخت‌ها",
    description: "دریافت اعلان درباره وضعیت پرداخت سفارش‌ها",
    icon: CreditCard,
  },
  {
    key: "shippingUpdates",
    title: "اطلاع‌رسانی ارسال",
    description: "دریافت خبر درباره ارسال و وضعیت مرسوله",
    icon: Truck,
  },
  {
    key: "promotions",
    title: "تخفیف‌ها و پیشنهادهای ویژه",
    description: "اطلاع از کاهش قیمت محصولات، تخفیف‌ها و پیشنهادهای جدید GEMMAMA",
    icon: Tag,
  },
  {
    key: "stockUpdates",
    title: "موجودشدن محصولات",
    description: "وقتی محصولی از علاقه‌مندی‌های شما دوباره موجود شود، مطلع می‌شوید.",
    icon: Warehouse,
  },
];

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "ذخیره تنظیمات با مشکل مواجه شد.";
}

export function NotificationPreferencesContent() {
  const {
    data: preferences,
    isLoading,
    isError,
    error,
    refetch,
  } = useNotificationPreferences();

  const updateMutation = useUpdateNotificationPreferences();

  async function handleToggle(
    key: keyof NotificationPreferences,
    checked: boolean,
  ) {
    try {
      await updateMutation.mutateAsync({ [key]: checked });
      toast.success("تنظیمات اعلان با موفقیت ذخیره شد.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (isLoading) {
    return (
      <div
        dir="rtl"
        className="rounded-2xl border border-brand-line bg-brand-ivory p-8 text-center text-sm text-brand-muted"
      >
        در حال دریافت تنظیمات اعلان‌ها...
      </div>
    );
  }

  if (isError || !preferences) {
    return (
      <div
        dir="rtl"
        className="rounded-2xl border border-brand-line bg-brand-ivory p-8 text-center"
      >
        <p className="text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => void refetch()}
        >
          تلاش دوباره
        </Button>
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-6">
      <section className="rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-xl bg-brand-cream text-brand-rose-gold">
            <Bell className="size-6" />
          </span>

          <div>
            <h2 className="font-semibold text-brand-brown">
              تنظیمات اعلان‌ها
            </h2>
            <p className="mt-1 text-sm text-brand-muted">
              مشخص کنید چه اعلان‌هایی از GEMMA دریافت کنید.
            </p>
          </div>
        </div>

        <div className="mt-7 divide-y divide-brand-line">
          {preferenceItems.map((item) => {
            const Icon = item.icon;
            const enabled = preferences[item.key];

            return (
              <div
                key={item.key}
                className="flex items-center gap-4 py-5 first:pt-0 last:pb-0"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-cream text-brand-rose-gold">
                  <Icon className="size-5" strokeWidth={1.7} />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-brand-brown">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-brand-muted">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.title}
                  disabled={updateMutation.isPending}
                  onClick={() => void handleToggle(item.key, !enabled)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-rose-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                    enabled ? "bg-brand-olive" : "bg-brand-line"
                  }`}
                >
                  <span
                    className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-[right] duration-200 ${
                      enabled ? "right-1" : "right-6"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <p className="px-2 text-xs leading-6 text-brand-muted">
        تنظیمات شما به‌صورت خودکار ذخیره می‌شوند. اعلان‌های سیستمی ضروری ممکن است مستقل از این تنظیمات ارسال شوند.
      </p>
    </div>
  );
}