import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { brandModule } from "@/features/brands/brand.module";
import { createBrandSchema } from "@/features/brands/presentation/schemas/brand.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  return successResponse(await brandModule.list(true));
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = createBrandSchema.safeParse(await parseJsonBody(request));

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات برند معتبر نیست.",
      statusCode: 400,
    });
  }

  const brand = await brandModule.create(validation.data);

  return successResponse(brand, "برند با موفقیت ایجاد شد.", 201);
});
