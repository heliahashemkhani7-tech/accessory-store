"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useAdminContactMessages,
  useDeleteAdminContactMessage,
  useUpdateAdminContactMessage,
  type ContactMessage,
  type ContactMessageStatus,
} from "../hooks/use-admin-contact-messages";

const statusLabels: Record<ContactMessageStatus, string> = {
  NEW: "جدید",
  IN_PROGRESS: "در حال بررسی",
  ANSWERED: "پاسخ داده‌شده",
  CLOSED: "بسته‌شده",
};

const statusStyles: Record<ContactMessageStatus, string> = {
  NEW: "bg-blue-100 text-blue-800",
  IN_PROGRESS: "bg-amber-100 text-amber-800",
  ANSWERED: "bg-green-100 text-green-800",
  CLOSED: "bg-gray-100 text-gray-700",
};

const statusOptions: { value: ContactMessageStatus | ""; label: string }[] = [
  { value: "", label: "همه پیام‌ها" },
  { value: "NEW", label: "جدید" },
  { value: "IN_PROGRESS", label: "در حال بررسی" },
  { value: "ANSWERED", label: "پاسخ داده‌شده" },
  { value: "CLOSED", label: "بسته‌شده" },
];

function getErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  return /[\u0600-\u06FF]/.test(message)
    ? message
    : "عملیات با مشکل مواجه شد.";
}

export function AdminContactMessageManagement() {
  const [status, setStatus] = useState<ContactMessageStatus | "">("");
  const [search, setSearch] = useState("");
  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessage | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [deletingMessage, setDeletingMessage] = useState<ContactMessage | null>(null);

  const {
    data: messages = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminContactMessages(status || undefined);

  const updateMessage = useUpdateAdminContactMessage();
  const deleteMessage = useDeleteAdminContactMessage();

  const filteredMessages = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();

    if (!term) return messages;

    return messages.filter((message) =>
      [
        message.name,
        message.email,
        message.phone ?? "",
        message.subject,
        message.message,
      ].some((value) => value.toLocaleLowerCase().includes(term)),
    );
  }, [messages, search]);

  async function saveChanges() {
    if (!selectedMessage) return;

    try {
      await updateMessage.mutateAsync({
        id: selectedMessage.id,
        input: {
          status: selectedMessage.status,
          adminNote: adminNote.trim() || null,
        },
      });

      toast.success("تغییرات پیام ذخیره شد.");
      setSelectedMessage(null);
    } catch (caughtError) {
      toast.error(getErrorMessage(caughtError));
    }
  }

  async function confirmDeleteMessage() {
    if (!deletingMessage) return;

    try {
      await deleteMessage.mutateAsync(deletingMessage.id);

      if (selectedMessage?.id === deletingMessage.id) {
        setSelectedMessage(null);
      }

      setDeletingMessage(null);
      toast.success("پیام حذف شد.");
    } catch (caughtError) {
      toast.error(getErrorMessage(caughtError));
    }
  }

  function openMessage(message: ContactMessage) {
    setSelectedMessage({ ...message });
    setAdminNote(message.adminNote ?? "");
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">مدیریت پیام‌های تماس</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            مشاهده پیام‌های دریافتی و پیگیری درخواست‌های کاربران
          </p>
        </div>

        <div className="rounded-lg border bg-background px-4 py-2 text-sm">
          تعداد پیام‌ها:
          <strong className="mr-2">
            {messages.length.toLocaleString("fa-IR")}
          </strong>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2">
        {(
          [
            ["NEW", "پیام‌های جدید"],
            ["IN_PROGRESS", "در حال بررسی"],
            ["ANSWERED", "پاسخ داده‌شده"],
            ["CLOSED", "بسته‌شده"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setStatus(value)}
            className={`rounded-xl border bg-background p-4 text-right transition hover:border-primary/50 ${
              status === value ? "border-primary bg-muted/40" : ""
            }`}
          >
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold">
              {messages.filter((message) => message.status === value).length.toLocaleString("fa-IR")}
            </p>
          </button>
        ))}
      </section>

      <section className="space-y-4 rounded-xl border bg-background p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="contact-search" className="text-sm font-medium">
              جست‌وجوی پیام
            </label>
            <input
              id="contact-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="نام، ایمیل، موضوع یا متن پیام..."
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="contact-status" className="text-sm font-medium">
              وضعیت پیام
            </label>
            <select
              id="contact-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ContactMessageStatus | "")
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatus("");
            }}
            className="h-10 rounded-md border px-4 text-sm hover:bg-muted"
          >
            پاک کردن فیلترها
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-10 rounded-md border px-4 text-sm hover:bg-muted disabled:opacity-50"
          >
            {isFetching ? "در حال دریافت..." : "به‌روزرسانی"}
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border bg-background">
        {isLoading ? (
          <p className="p-12 text-center text-sm text-muted-foreground">
            در حال دریافت پیام‌ها...
          </p>
        ) : isError ? (
          <div className="space-y-3 p-12 text-center">
            <p className="text-sm text-destructive">
              {getErrorMessage(error)}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
            >
              تلاش مجدد
            </button>
          </div>
        ) : filteredMessages.length === 0 ? (
          <p className="p-12 text-center text-sm text-muted-foreground">
            پیامی با این مشخصات پیدا نشد.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-right text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 font-medium">فرستنده</th>
                  <th className="px-4 py-3 font-medium">موضوع</th>
                  <th className="px-4 py-3 font-medium">تاریخ دریافت</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredMessages.map((message) => (
                  <tr key={message.id} className="hover:bg-muted/30">
                    <td className="px-4 py-4">
                      <p className="font-medium">{message.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground" dir="ltr">
                        {message.email}
                      </p>
                    </td>
                    <td className="max-w-64 truncate px-4 py-4">
                      {message.subject}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                      {new Date(message.createdAt).toLocaleDateString("fa-IR")}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[message.status]}`}>
                        {statusLabels[message.status]}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openMessage(message)}
                          className="rounded-md border px-3 py-2 text-xs hover:bg-muted"
                        >
                          مشاهده
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingMessage(message)}
                          disabled={deleteMessage.isPending}
                          className="rounded-md border border-destructive/30 px-3 py-2 text-xs text-destructive hover:bg-destructive/5 disabled:opacity-50"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedMessage && (
        <section className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"><div className="my-auto max-h-[90vh] w-full max-w-3xl space-y-5 overflow-y-auto rounded-xl border bg-background p-5 shadow-2xl sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">جزئیات پیام</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedMessage.subject}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMessage(null)}
              className="rounded-md border px-3 py-2 text-sm hover:bg-muted"
            >
              بستن جزئیات
            </button>
          </div>

          <div className="grid gap-4 rounded-lg bg-muted/30 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">نام فرستنده</p>
              <p className="mt-1 text-sm font-medium">{selectedMessage.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">ایمیل</p>
              <a href={`mailto:${selectedMessage.email}`} dir="ltr" className="mt-1 block text-sm text-primary hover:underline">
                {selectedMessage.email}
              </a>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">شماره تماس</p>
              {selectedMessage.phone ? (
                <a href={`tel:${selectedMessage.phone}`} dir="ltr" className="mt-1 block text-sm text-primary hover:underline">
                  {selectedMessage.phone}
                </a>
              ) : (
                <p className="mt-1 text-sm">ثبت نشده</p>
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground">تاریخ دریافت</p>
              <p className="mt-1 text-sm">
                {new Date(selectedMessage.createdAt).toLocaleString("fa-IR")}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-medium">متن پیام</h3>
            <p className="whitespace-pre-wrap rounded-lg border p-4 text-sm leading-8">
              {selectedMessage.message}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="message-status" className="text-sm font-medium">
                وضعیت پیام
              </label>
              <select
                id="message-status"
                value={selectedMessage.status}
                onChange={(event) =>
                  setSelectedMessage((current) =>
                    current
                      ? {
                          ...current,
                          status: event.target.value as ContactMessageStatus,
                        }
                      : current,
                  )
                }
                className="h-11 w-full rounded-md border bg-background px-3 text-sm"
              >
                {statusOptions.filter((option) => option.value).map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="admin-note" className="text-sm font-medium">
                یادداشت مدیریتی
              </label>
              <textarea
                id="admin-note"
                value={adminNote}
                onChange={(event) => setAdminNote(event.target.value)}
                maxLength={5000}
                rows={4}
                placeholder="یادداشت داخلی برای پیگیری این پیام..."
                className="w-full rounded-md border bg-background px-3 py-2 text-sm leading-7 outline-none focus:ring-2 focus:ring-ring"
              />
              <p className="text-left text-xs text-muted-foreground">
                {adminNote.length.toLocaleString("fa-IR")} از ۵۰۰۰ نویسه
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={() => setSelectedMessage(null)}
              className="rounded-lg border px-4 py-2.5 text-sm hover:bg-muted"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={saveChanges}
              disabled={updateMessage.isPending || adminNote.length > 5000}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {updateMessage.isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>
          </div>
        </div></section>
      )}
      {deletingMessage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-message-title"
            className="w-full max-w-md space-y-5 rounded-2xl border bg-background p-6 shadow-2xl"
          >
            <div>
              <h2 id="delete-message-title" className="text-lg font-semibold">
                حذف پیام
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                آیا از حذف پیام «{deletingMessage.subject}» اطمینان داری؟
                این عملیات قابل بازگشت نیست.
              </p>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <button
                type="button"
                onClick={() => setDeletingMessage(null)}
                disabled={deleteMessage.isPending}
                className="rounded-lg border px-4 py-2.5 text-sm hover:bg-muted disabled:opacity-50"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={confirmDeleteMessage}
                disabled={deleteMessage.isPending}
                className="rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-white hover:bg-destructive/90 disabled:opacity-50"
              >
                {deleteMessage.isPending ? "در حال حذف..." : "حذف پیام"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}