"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSettings, useUpdateSettings } from "../hooks/use-settings";

const fields = [
  {
    title: "اطلاعات فروشگاه",
    description: "نام و معرفی فروشگاه",
    items: [
      { key: "store.name", label: "نام فروشگاه", placeholder: "GEMMA", multiline: false },
      { key: "store.description", label: "توضیحات فروشگاه", placeholder: "معرفی کوتاه فروشگاه...", multiline: true },
      { key: "store.logo", label: "آدرس لوگو", placeholder: "https://example.com/logo.png", multiline: false },
    ],
  },
  {
    title: "اطلاعات تماس",
    description: "راه‌های ارتباط مشتریان با فروشگاه",
    items: [
      { key: "contact.phone", label: "شماره تماس", placeholder: "شماره تماس فروشگاه", multiline: false },
      { key: "contact.email", label: "ایمیل", placeholder: "info@example.com", multiline: false },
      { key: "contact.address", label: "آدرس", placeholder: "آدرس فروشگاه", multiline: true },
    ],
  },
  {
    title: "شبکه‌های اجتماعی",
    description: "لینک صفحات رسمی GEMMA",
    items: [
      { key: "social.instagram", label: "اینستاگرام", placeholder: "https://instagram.com/...", multiline: false },
      { key: "social.telegram", label: "تلگرام", placeholder: "https://t.me/...", multiline: false },
      { key: "social.whatsapp", label: "واتساپ", placeholder: "https://wa.me/...", multiline: false },
    ],
  },
  {
    title: "بهینه‌سازی موتور جست‌وجو (SEO)",
    description: "اطلاعات نمایشی سایت در نتایج جست‌وجو",
    items: [
      { key: "seo.title", label: "عنوان سایت", placeholder: "GEMMA | Elegance in Every Detail", multiline: false },
      { key: "seo.description", label: "توضیحات متا", placeholder: "توضیحات کوتاه برای موتورهای جست‌وجو...", multiline: true },
    ],
  },
] as const;

type SettingsValues = Record<string, string>;

export function SettingsManagement() {
  const { data, isLoading, isError, error, refetch } = useSettings();
  const updateSettings = useUpdateSettings();
  const [values, setValues] = useState<SettingsValues>({});
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!data || initialized) return;

    const initialValues: SettingsValues = {};

    for (const section of fields) {
      for (const field of section.items) {
        const setting = data.find((item) => item.key === field.key);
        const value = setting?.value;

        initialValues[field.key] =
          typeof value === "string" ? value : "";
      }
    }

    setValues(initialValues);
    setInitialized(true);
  }, [data, initialized]);

  function handleChange(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSave() {
    const settings = fields.flatMap((section) =>
      section.items.map((field) => ({
        key: field.key,
        value: values[field.key] ?? "",
        description: field.label,
      })),
    );

    try {
      await updateSettings.mutateAsync(settings);
      toast.success("تنظیمات فروشگاه با موفقیت ذخیره شد.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ذخیره تنظیمات با مشکل مواجه شد.",
      );
    }
  }

  if (isLoading) {
    return (
      <div dir="rtl" className="rounded-xl border bg-background p-10 text-center text-sm text-muted-foreground">
        در حال دریافت تنظیمات فروشگاه...
      </div>
    );
  }

  if (isError) {
    return (
      <div dir="rtl" className="space-y-4 rounded-xl border bg-background p-8 text-center">
        <p className="text-sm text-destructive">
          {error instanceof Error ? error.message : "دریافت تنظیمات ناموفق بود."}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-lg border px-4 py-2 text-sm hover:bg-muted"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">تنظیمات فروشگاه</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            مدیریت اطلاعات عمومی و ارتباطی GEMMA
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={updateSettings.isPending}
          className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updateSettings.isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </button>
      </div>

      {fields.map((section) => (
        <section
          key={section.title}
          className="space-y-5 rounded-xl border bg-background p-5 sm:p-6"
        >
          <div>
            <h2 className="font-semibold">{section.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {section.description}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {section.items.map((field) => (
              <div
                key={field.key}
                className={`space-y-2 ${field.multiline ? "sm:col-span-2" : ""}`}
              >
                <label htmlFor={field.key} className="text-sm font-medium">
                  {field.label}
                </label>

                {field.multiline ? (
                  <textarea
                    id={field.key}
                    value={values[field.key] ?? ""}
                    onChange={(event) =>
                      handleChange(field.key, event.target.value)
                    }
                    placeholder={field.placeholder}
                    rows={3}
                    className="w-full resize-y rounded-lg border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                ) : (
                  <input
                    id={field.key}
                    type="text"
                    value={values[field.key] ?? ""}
                    onChange={(event) =>
                      handleChange(field.key, event.target.value)
                    }
                    placeholder={field.placeholder}
                    className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={updateSettings.isPending}
          className="h-10 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {updateSettings.isPending ? "در حال ذخیره..." : "ذخیره تنظیمات"}
        </button>
      </div>
    </div>
  );
}
