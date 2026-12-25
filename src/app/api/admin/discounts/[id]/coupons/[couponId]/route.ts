import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { discountsModule } from "@/features/discounts/discounts.module";
import { updateCouponSchema } from "@/features/discounts/presentation/schemas/coupon.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string; couponId: string }>;
};

async function ensureCouponBelongsToDiscount(discountId: string, couponId: string) {
  const discount = await discountsModule.getDiscountById.execute(discountId);

  if (!discount) {
    throw new AppError({
      code: ERROR_CODES.NOT_FOUND,
      message: "تخفیف موردنظر پیدا نشد.",
      statusCode: 404,
    });
  }

  const coupons = await discountsModule.listCoupons.execute(discountId);
  const coupon = coupons.find((item) => item.id === couponId);

  if (!coupon) {
    throw new AppError({
      code: ERROR_CODES.NOT_FOUND,
      message: "کوپن موردنظر پیدا نشد.",
      statusCode: 404,
    });
  }

  return coupon;
}

export const PATCH = withApiHandler(async (
  request: NextRequest,
  context: RouteContext,
) => {
  await requireAdmin();

  const { id, couponId } = await context.params;

  await ensureCouponBelongsToDiscount(id, couponId);

  const body = await parseJsonBody(request);
  const validation = updateCouponSchema.safeParse(body);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات ویرایش کوپن نامعتبر است.",
      statusCode: 400,
    });
  }

  const coupon = await discountsModule.updateCoupon.execute(couponId, validation.data);

  return successResponse(coupon, "کوپن با موفقیت ویرایش شد.");
});

export const DELETE = withApiHandler(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await requireAdmin();

  const { id, couponId } = await context.params;

  await ensureCouponBelongsToDiscount(id, couponId);
  await discountsModule.deactivateCoupon.execute(couponId);

  return successResponse({ id: couponId }, "کوپن با موفقیت غیرفعال شد.");
});