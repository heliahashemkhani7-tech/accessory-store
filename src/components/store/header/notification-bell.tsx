"use client";

import { useState } from "react";
import {
  Bell,
  CheckCheck,
  CreditCard,
  Info,
  Package,
  Tag,
  Truck,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotifications,
  useUnreadNotificationCount,
  type NotificationItem,
} from "@/features/notifications/presentation/hooks/use-notifications";

function NotificationPriceDetails({ notification }: { notification: NotificationItem }) {
  if (notification.type !== "DISCOUNT" || !notification.data) return null;

  const oldPrice = Number(notification.data.oldPrice);
  const newPrice = Number(notification.data.newPrice);
  const savings = Number(notification.data.savings);
  const discountPercent = Number(notification.data.discountPercent);

  if (![oldPrice, newPrice, savings, discountPercent].every(Number.isFinite)) return null;

  const formatPrice = (value: number) =>
    `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;

  return (
    <div className="mt-3 rounded-xl border border-brand-line bg-brand-muted-surface/50 p-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">قیمت قبلی</span>
        <span className="text-muted-foreground line-through">{formatPrice(oldPrice)}</span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-brand-brown">قیمت جدید</span>
        <span className="font-semibold text-brand-rose-gold">{formatPrice(newPrice)}</span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-2 text-xs">
        <span className="text-muted-foreground">میزان صرفه‌جویی</span>
        <span className="font-medium text-brand-rose-gold">
          {formatPrice(savings)} ({new Intl.NumberFormat("fa-IR").format(discountPercent)}٪)
        </span>
      </div>
    </div>
  );
}
const iconClass =
  "size-4 shrink-0 text-brand-rose-gold";

function NotificationIcon({ type }: { type: NotificationItem["type"] }) {
  switch (type) {
    case "ORDER":
      return <Package className={iconClass} />;
    case "PAYMENT":
      return <CreditCard className={iconClass} />;
    case "SHIPPING":
      return <Truck className={iconClass} />;
    case "DISCOUNT":
      return <Tag className={iconClass} />;
    default:
      return <Info className={iconClass} />;
  }
}

function formatNotificationDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);

  const unreadQuery = useUnreadNotificationCount();
  const notificationsQuery = useNotifications(open);

  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();

  const unreadCount = unreadQuery.data?.count ?? 0;
  const notifications = notificationsQuery.data?.items ?? [];

  function handleMarkAsRead(id: string) {
    markAsRead.mutate(id);
  }

  function handleMarkAllAsRead() {
    markAllAsRead.mutate();
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        type="button"
        aria-label="اعلان‌ها"
        title="اعلان‌ها"
        className="relative inline-flex size-9 items-center justify-center rounded-full text-brand-brown transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-muted-surface hover:text-brand-rose-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-rose-gold sm:size-10"
      >
        <Bell className="size-[1.15rem]" strokeWidth={1.6} />

        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -left-0.5 flex min-w-4 items-center justify-center rounded-full bg-brand-rose-gold px-1 py-0.5 text-[10px] leading-none text-white">
            {unreadCount > 99 ? "۹۹+" : unreadCount.toLocaleString("fa-IR")}
          </span>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        side="bottom"
        sideOffset={10}
        className="w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-brand-muted-surface bg-background p-0 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-brand-brown">
              اعلان‌ها
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {unreadCount > 0
                ? `${unreadCount.toLocaleString("fa-IR")} اعلان خوانده‌نشده`
                : "همه اعلان‌ها خوانده شده‌اند"}
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              disabled={markAllAsRead.isPending}
              className="inline-flex items-center gap-1 text-xs text-brand-rose-gold transition-colors hover:text-brand-brown disabled:opacity-50"
            >
              <CheckCheck className="size-3.5" />
              خواندن همه
            </button>
          )}
        </div>

        <div className="max-h-[min(26rem,65vh)] overflow-y-auto">
          {notificationsQuery.isPending && (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              در حال دریافت اعلان‌ها...
            </div>
          )}

          {notificationsQuery.isError && (
            <div className="px-4 py-8 text-center text-sm text-destructive">
              دریافت اعلان‌ها با مشکل مواجه شد.
              <button
                type="button"
                onClick={() => notificationsQuery.refetch()}
                className="mt-2 block w-full text-xs text-brand-rose-gold"
              >
                تلاش مجدد
              </button>
            </div>
          )}

          {!notificationsQuery.isPending &&
            !notificationsQuery.isError &&
            notifications.length === 0 && (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-muted-foreground">
                <Bell className="size-7 opacity-40" />
                <p className="text-sm">هنوز اعلانی ندارید.</p>
              </div>
            )}

          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`flex gap-3 border-b border-border px-4 py-3 last:border-b-0 ${
                notification.readAt ? "" : "bg-brand-muted-surface/40"
              }`}
            >
              <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-muted-surface">
                <NotificationIcon type={notification.type} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-brand-brown">
                    {notification.title}
                  </p>

                  {!notification.readAt && (
                    <span className="mt-1 size-2 shrink-0 rounded-full bg-brand-rose-gold" />
                  )}
                </div>

                <p className="mt-1 whitespace-pre-wrap text-xs leading-6 text-muted-foreground">
                  {notification.message}
                </p>

                <NotificationPriceDetails notification={notification} />

                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-muted-foreground">
                    {formatNotificationDate(notification.createdAt)}
                  </span>

                  {!notification.readAt && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(notification.id)}
                      disabled={markAsRead.isPending}
                      className="text-[11px] text-brand-rose-gold hover:text-brand-brown disabled:opacity-50"
                    >
                      خواندم
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}