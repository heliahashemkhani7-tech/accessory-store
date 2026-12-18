"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  Search,
  Users,
  UserRound,
  ShieldCheck,
  Eye,
  RefreshCw,
  X,
} from "lucide-react";

import {
  useAdminUsers,
  useAdminUserDetails,
  useChangeAdminUserRole,
  type AdminUser,
} from "../hooks/use-admin-users";
import type { UserRole } from "../../domain/entities/user.entity";

const PAGE_SIZE = 10;

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const tomanFormatter = new Intl.NumberFormat("fa-IR");

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

function roleLabel(role: UserRole) {
  return role === "ADMIN" ? "مدیر" : "مشتری";
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "درخواست با مشکل مواجه شد.";
}

function UserDetailsDialog({
  userId,
  onClose,
}: {
  userId: string;
  onClose: () => void;
}) {
  const { data: user, isLoading, isError, error, refetch } =
    useAdminUserDetails(userId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        dir="rtl"
        className="my-auto max-h-[90vh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-2xl border bg-background p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 id="user-details-title" className="text-lg font-semibold">
            جزئیات حساب کاربری
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="rounded-lg p-2 transition hover:bg-muted"
          >
            <X className="size-5" />
          </button>
        </div>

        {isLoading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            در حال دریافت اطلاعات کاربر...
          </p>
        ) : isError || !user ? (
          <div className="space-y-3 py-8 text-center">
            <p className="text-sm text-destructive">
              {getErrorMessage(error)}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-muted"
            >
              تلاش دوباره
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-4 rounded-xl bg-muted/40 p-4">
              <div className="flex size-14 items-center justify-center overflow-hidden rounded-full bg-background text-xl font-semibold">
                {user.image ? (
                  <img
                    src={user.image}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  (user.name || user.email).slice(0, 1).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <p className="font-semibold">
                  {user.name || "بدون نام"}
                </p>
                <p dir="ltr" className="mt-1 break-all text-right text-sm text-muted-foreground">
                  {user.email}
                </p>
                <span className="mt-2 inline-flex rounded-full bg-background px-3 py-1 text-xs">
                  {roleLabel(user.role)}
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border p-4">
                <p className="text-xs text-muted-foreground">تاریخ عضویت</p>
                <p className="mt-2 text-sm font-medium">
                  {formatDate(user.createdAt)}
                </p>
              </div>
              <div className="rounded-xl border p-4">
                <p className="text-xs text-muted-foreground">آخرین به‌روزرسانی</p>
                <p className="mt-2 text-sm font-medium">
                  {formatDate(user.updatedAt)}
                </p>
              </div>
              <div className="rounded-xl border p-4">
                <p className="text-xs text-muted-foreground">تعداد کل سفارش‌ها</p>
                <p className="mt-2 text-lg font-semibold">
                  {user.orderCount.toLocaleString("fa-IR")}
                </p>
              </div>
              <div className="rounded-xl border p-4">
                <p className="text-xs text-muted-foreground">سفارش‌های موفق</p>
                <p className="mt-2 text-lg font-semibold">
                  {user.successfulOrderCount.toLocaleString("fa-IR")}
                </p>
              </div>
              <div className="rounded-xl border p-4 sm:col-span-2">
                <p className="text-xs text-muted-foreground">مجموع خریدهای موفق</p>
                <p className="mt-2 text-lg font-semibold">
                  {tomanFormatter.format(user.totalSpent)} تومان
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold">سفارش‌های اخیر</h3>

              {user.recentOrders.length === 0 ? (
                <p className="rounded-xl bg-muted/40 p-5 text-center text-sm text-muted-foreground">
                  این کاربر هنوز سفارشی ثبت نکرده است.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl border">
                  <table className="w-full min-w-[480px] text-right text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-3 py-3 font-medium">شماره سفارش</th>
                        <th className="px-3 py-3 font-medium">وضعیت</th>
                        <th className="px-3 py-3 font-medium">مبلغ</th>
                        <th className="px-3 py-3 font-medium">تاریخ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {user.recentOrders.map((order) => (
                        <tr key={order.id}>
                          <td className="px-3 py-3 font-medium">
                            {order.orderNumber}
                          </td>
                          <td className="px-3 py-3">{order.status}</td>
                          <td className="whitespace-nowrap px-3 py-3">
                            {tomanFormatter.format(order.total)} تومان
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex justify-end border-t pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-5 py-2 text-sm transition hover:bg-muted"
          >
            بستن
          </button>
        </div>
      </section>
    </div>
  );
}

export function AdminUserManagement() {
  const { data: session } = useSession();

  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [page, setPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [roleChangeTarget, setRoleChangeTarget] = useState<{
    user: AdminUser;
    role: UserRole;
  } | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminUsers({
    page,
    limit: PAGE_SIZE,
    search: search.trim() || undefined,
    role: role || undefined,
  });

  const changeRole = useChangeAdminUserRole();

  const totalPages = Math.max(1, data?.totalPages ?? 1);

  function resetFilters() {
    setSearch("");
    setRole("");
    setPage(1);
  }

  async function handleRoleChange() {
    if (!roleChangeTarget) return;

    try {
      await changeRole.mutateAsync({
        userId: roleChangeTarget.user.id,
        role: roleChangeTarget.role,
      });

      toast.success("نقش کاربر با موفقیت تغییر کرد.");
      setRoleChangeTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">مدیریت کاربران</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            مشاهده اطلاعات مشتریان و مدیریت نقش حساب‌های کاربری
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border bg-background px-4 py-3">
          <Users className="size-5 text-muted-foreground" />
          <div>
            <p className="text-xs text-muted-foreground">تعداد کل کاربران</p>
            <p className="font-semibold tabular-nums">
              {data?.total.toLocaleString("fa-IR") ?? "—"}
            </p>
          </div>
        </div>
      </div>

      <section className="space-y-4 rounded-xl border bg-background p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="user-search" className="text-sm font-medium">
              جست‌وجوی کاربر
            </label>
            <div className="relative">
              <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="user-search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="نام یا ایمیل کاربر..."
                className="h-10 w-full rounded-lg border bg-background pr-10 pl-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="user-role" className="text-sm font-medium">
              نوع حساب
            </label>
            <select
              id="user-role"
              value={role}
              onChange={(event) => {
                setRole(event.target.value as UserRole | "");
                setPage(1);
              }}
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
            >
              <option value="">همه کاربران</option>
              <option value="CUSTOMER">مشتریان</option>
              <option value="ADMIN">مدیران</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg border px-4 py-2 text-sm transition hover:bg-muted"
          >
            پاک کردن فیلترها
          </button>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
            به‌روزرسانی
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border bg-background">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            در حال دریافت کاربران...
          </div>
        ) : isError ? (
          <div className="space-y-3 p-12 text-center">
            <p className="text-sm text-destructive">
              {getErrorMessage(error)}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-muted"
            >
              تلاش دوباره
            </button>
          </div>
        ) : !data?.items.length ? (
          <div className="p-12 text-center">
            <UserRound className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              کاربری با این مشخصات پیدا نشد.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-right text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 font-medium">کاربر</th>
                    <th className="px-4 py-3 font-medium">ایمیل</th>
                    <th className="px-4 py-3 font-medium">نقش</th>
                    <th className="px-4 py-3 font-medium">تعداد سفارش</th>
                    <th className="px-4 py-3 font-medium">تاریخ عضویت</th>
                    <th className="px-4 py-3 font-medium">عملیات</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {data.items.map((user) => {
                    const isCurrentUser = user.id === session?.user?.id;

                    return (
                      <tr key={user.id} className="transition hover:bg-muted/30">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-medium">
                              {user.image ? (
                                <img
                                  src={user.image}
                                  alt=""
                                  className="size-full object-cover"
                                />
                              ) : (
                                (user.name || user.email)
                                  .slice(0, 1)
                                  .toUpperCase()
                              )}
                            </div>
                            <span className="font-medium">
                              {user.name || "بدون نام"}
                              {isCurrentUser && (
                                <span className="mr-2 text-xs text-muted-foreground">
                                  (شما)
                                </span>
                              )}
                            </span>
                          </div>
                        </td>

                        <td dir="ltr" className="px-4 py-4 text-right text-muted-foreground">
                          {user.email}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={
                              user.role === "ADMIN"
                                ? "inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800"
                                : "inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                            }
                          >
                            {user.role === "ADMIN" ? (
                              <ShieldCheck className="size-3.5" />
                            ) : (
                              <UserRound className="size-3.5" />
                            )}
                            {roleLabel(user.role)}
                          </span>
                        </td>

                        <td className="px-4 py-4 tabular-nums">
                          {user.orderCount.toLocaleString("fa-IR")}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedUserId(user.id)}
                              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs transition hover:bg-muted"
                            >
                              <Eye className="size-4" />
                              جزئیات
                            </button>

                            {!(isCurrentUser && user.role === "ADMIN") && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRoleChangeTarget({
                                    user,
                                    role:
                                      user.role === "ADMIN"
                                        ? "CUSTOMER"
                                        : "ADMIN",
                                  })
                                }
                                className="rounded-lg px-2.5 py-2 text-xs text-primary transition hover:bg-primary/10"
                              >
                                {user.role === "ADMIN"
                                  ? "تبدیل به مشتری"
                                  : "ارتقا به مدیر"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4">
              <span className="text-sm text-muted-foreground">
                صفحه {page.toLocaleString("fa-IR")} از{" "}
                {totalPages.toLocaleString("fa-IR")}
                {" — "}
                {data.total.toLocaleString("fa-IR")} کاربر
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  قبلی
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  بعدی
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {selectedUserId && (
        <UserDetailsDialog
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
        />
      )}

      {roleChangeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="change-user-role-title"
            dir="rtl"
            className="w-full max-w-md space-y-5 rounded-xl border bg-background p-6 shadow-xl"
          >
            <div className="space-y-2">
              <h2 id="change-user-role-title" className="text-lg font-semibold">
                تأیید تغییر نقش کاربر
              </h2>
              <p className="text-sm leading-7 text-muted-foreground">
                آیا از تغییر نقش حساب{" "}
                <strong className="text-foreground">
                  {roleChangeTarget.user.name || roleChangeTarget.user.email}
                </strong>{" "}
                به «{roleLabel(roleChangeTarget.role)}» اطمینان دارید؟
              </p>
              <p className="text-xs leading-6 text-muted-foreground">
                با این تغییر، سطح دسترسی حساب کاربر تغییر خواهد کرد.
              </p>
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <button
                type="button"
                disabled={changeRole.isPending}
                onClick={() => setRoleChangeTarget(null)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={changeRole.isPending}
                onClick={() => void handleRoleChange()}
                className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
              >
                {changeRole.isPending
                  ? "در حال ذخیره..."
                  : "تأیید تغییر نقش"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}