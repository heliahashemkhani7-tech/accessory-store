import { Prisma } from "@/generated/prisma/client";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

type TransactionClient = Prisma.TransactionClient;

type ValidateCouponInput = {
  code: string;
  userId: string;
  subtotal: number;
  hasActiveDirectDiscount: boolean;
  lockUsage?: boolean;
};

function conflict(message: string) {
  return new AppError({
    code: ERROR_CODES.CONFLICT,
    message,
    statusCode: 409,
  });
}

export async function validateCoupon(
  tx: TransactionClient,
  input: ValidateCouponInput,
) {
  if (input.hasActiveDirectDiscount) {
    throw conflict(
      "برای این سبد خرید امکان استفاده از کد تخفیف وجود ندارد؛ حداقل یک محصول دارای تخفیف مستقیم است.",
    );
  }

  const code = input.code.trim().toUpperCase();

  let coupon = await tx.coupon.findUnique({
    where: { code },
    include: { discount: true },
  });

  if (!coupon || !coupon.isActive || !coupon.discount.isActive) {
    throw conflict("کد تخفیف نامعتبر یا غیرفعال است.");
  }

  if (input.lockUsage) {
    await tx.$queryRaw`
      SELECT id
      FROM "Discount"
      WHERE id = ${coupon.discountId}
      FOR UPDATE
    `;

    coupon = await tx.coupon.findUnique({
      where: { code },
      include: { discount: true },
    });

    if (!coupon || !coupon.isActive || !coupon.discount.isActive) {
      throw conflict("کد تخفیف نامعتبر یا غیرفعال است.");
    }
  }

  const discount = coupon.discount;
  const now = new Date();

  if (discount.startsAt > now || discount.endsAt < now) {
    throw conflict("مهلت استفاده از این کد تخفیف به پایان رسیده است.");
  }

  if (
    discount.minOrderAmount !== null &&
    input.subtotal < discount.minOrderAmount.toNumber()
  ) {
    throw conflict(
      `حداقل مبلغ سفارش برای استفاده از این کد ${discount.minOrderAmount.toNumber()} تومان است.`,
    );
  }

  let usages: Array<{ userId: string }>;

  if (input.lockUsage) {
    // Locking read: sees the latest committed usage rows after the
    // parent Discount row has been locked.
    usages = await tx.$queryRaw<Array<{ userId: string }>>`
      SELECT "userId"
      FROM "DiscountUsage"
      WHERE "discountId" = ${discount.id}
      FOR UPDATE
    `;
  } else {
    usages = await tx.discountUsage.findMany({
      where: { discountId: discount.id },
      select: { userId: true },
    });
  }

  if (
    discount.usageLimit !== null &&
    usages.length >= discount.usageLimit
  ) {
    throw conflict("ظرفیت استفاده از این کد تخفیف تکمیل شده است.");
  }

  const userUsageCount = usages.filter(
    (usage) => usage.userId === input.userId,
  ).length;

  if (
    discount.perUserLimit !== null &&
    userUsageCount >= discount.perUserLimit
  ) {
    throw conflict("محدودیت تعداد استفاده شما از این کد تخفیف تکمیل شده است.");
  }

  const discountValue = discount.value.toNumber();

  let couponDiscountAmount =
    discount.type === "PERCENTAGE"
      ? Math.floor((input.subtotal * discountValue) / 100)
      : Math.floor(discountValue);

  if (discount.maxDiscountAmount !== null) {
    couponDiscountAmount = Math.min(
      couponDiscountAmount,
      discount.maxDiscountAmount.toNumber(),
    );
  }

  couponDiscountAmount = Math.max(
    0,
    Math.min(couponDiscountAmount, input.subtotal),
  );

  return {
    couponId: coupon.id,
    code: coupon.code,
    discountId: discount.id,
    discountName: discount.name,
    discountType: discount.type,
    discountValue,
    subtotal: input.subtotal,
    couponDiscountAmount,
    totalAfterCoupon: input.subtotal - couponDiscountAmount,
  };
}