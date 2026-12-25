import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { discountsModule } from "@/features/discounts/discounts.module";
import { createDiscountNotificationSafely } from "@/features/notifications/application/create-discount-notification-safely";
import {
  createDiscountSchema,
  discountFiltersSchema,
} from "@/features/discounts/presentation/schemas/discount.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = discountFiltersSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "پارامترهای جستجوی تخفیف نامعتبر هستند.",
      statusCode: 400,
    });
  }

  const discounts = await discountsModule.listDiscounts.execute(
    validation.data,
  );


  return successResponse(discounts);
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const body = await parseJsonBody(request);
  const validation = createDiscountSchema.safeParse(body);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات تخفیف نامعتبر است.",
      statusCode: 400,
    });
  }

  const discount = await discountsModule.createDiscount.execute(
    validation.data,
  );

  await createDiscountNotificationSafely(discount);

  return successResponse(discount, "تخفیف با موفقیت ایجاد شد.", 201);
});
