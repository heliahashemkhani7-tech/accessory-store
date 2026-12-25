import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { discountsModule } from "@/features/discounts/discounts.module";
import { createDiscountNotificationSafely } from "@/features/notifications/application/create-discount-notification-safely";
import { updateDiscountSchema } from "@/features/discounts/presentation/schemas/discount.schema";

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

  return successResponse(discount);
});

export const PATCH = withApiHandler(async (
  request: NextRequest,
  context: RouteContext,
) => {
  await requireAdmin();

  const { id } = await context.params;
  const body = await parseJsonBody(request);
  const validation = updateDiscountSchema.safeParse(body);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات ویرایش تخفیف نامعتبر است.",
      statusCode: 400,
    });
  }

  const previousDiscount = await discountsModule.getDiscountById.execute(id);

  const discount = await discountsModule.updateDiscount.execute(id, validation.data);

  await createDiscountNotificationSafely(discount, previousDiscount);

  return successResponse(discount, "تخفیف با موفقیت ویرایش شد.");
});

export const DELETE = withApiHandler(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await requireAdmin();

  const { id } = await context.params;

  await discountsModule.deactivateDiscount.execute(id);

  return successResponse({ id }, "تخفیف با موفقیت غیرفعال شد.");
});