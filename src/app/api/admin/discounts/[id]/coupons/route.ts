import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { discountsModule } from "@/features/discounts/discounts.module";
import { createCouponSchema } from "@/features/discounts/presentation/schemas/coupon.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withApiHandler(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await requireAdmin();

  const { id } = await context.params;
  const discount = await discountsModule.getDiscountById.execute(id);

  if (!discount) {
    throw new AppError({
      code: ERROR_CODES.NOT_FOUND,
      message: "تخفیف موردنظر پیدا نشد.",
      statusCode: 404,
    });
  }

  const coupons = await discountsModule.listCoupons.execute(id);

  return successResponse(coupons);
});

export const POST = withApiHandler(async (
  request: NextRequest,
  context: RouteContext,
) => {
  await requireAdmin();

  const { id } = await context.params;
  const discount = await discountsModule.getDiscountById.execute(id);

  if (!discount) {
    throw new AppError({
      code: ERROR_CODES.NOT_FOUND,
      message: "تخفیف موردنظر پیدا نشد.",
      statusCode: 404,
    });
  }

  const body = await parseJsonBody(request);
  const validation = createCouponSchema.safeParse(body);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات کوپن نامعتبر است.",
      statusCode: 400,
    });
  }

  const coupon = await discountsModule.createCoupon.execute({
    ...validation.data,
    discountId: id,
  });

  return successResponse(coupon, "کوپن با موفقیت ایجاد شد.", 201);
});