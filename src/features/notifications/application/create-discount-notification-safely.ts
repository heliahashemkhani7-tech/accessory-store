import type { DiscountEntity } from "@/features/discounts/domain/entities/discount.entity";
import { notificationsModule } from "../notifications.module";

function isAvailable(discount: DiscountEntity, now: Date) {
  return (
    discount.isActive &&
    discount.startsAt <= now &&
    discount.endsAt > now &&
    (discount.usageLimit === null ||
      discount.usageCount < discount.usageLimit)
  );
}

export async function createDiscountNotificationSafely(
  discount: DiscountEntity,
  previousDiscount?: DiscountEntity | null,
) {
  const now = new Date();

  if (
    !isAvailable(discount, now) ||
    (previousDiscount && isAvailable(previousDiscount, now))
  ) {
    return;
  }

  const value =
    discount.type === "PERCENTAGE"
      ? `${discount.value.toLocaleString("fa-IR")}٪`
      : `${discount.value.toLocaleString("fa-IR")} تومان`;

  try {
    await notificationsModule.createForPromotions.execute({
      type: "DISCOUNT",
      title: "تخفیف جدید فعال شد",
      message: `تخفیف «${discount.name}» به ارزش ${value} فعال شده است.`,
      data: {
        discountId: discount.id,
        discountName: discount.name,
        type: discount.type,
        value: discount.value,
        startsAt: discount.startsAt.toISOString(),
        endsAt: discount.endsAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("[notifications] Failed to create discount notifications:", {
      discountId: discount.id,
      error,
    });
  }
}