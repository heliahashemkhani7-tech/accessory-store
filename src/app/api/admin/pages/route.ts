import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { pageModule } from "@/features/content/page.module";
import { createPageSchema } from "@/features/content/presentation/schemas/page.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  return successResponse(await pageModule.list(true));
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = createPageSchema.safeParse(await parseJsonBody(request));

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات صفحه معتبر نیست.",
      statusCode: 400,
    });
  }

  const page = await pageModule.create(validation.data);

  return successResponse(page, "صفحه با موفقیت ایجاد شد.", 201);
});
