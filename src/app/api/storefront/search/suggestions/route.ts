import { NextRequest } from "next/server";
import { z } from "zod";
import { storefrontModule } from "@/features/storefront/storefront.module";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { withApiHandler } from "@/shared/http/api-handler";
import { successResponse } from "@/shared/http/api-response";

const querySchema = z.string().trim().min(2).max(80);

export const GET = withApiHandler(async (request: NextRequest) => {
  const validation = querySchema.safeParse(
    request.nextUrl.searchParams.get("q") ?? "",
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "عبارت جست‌وجو باید بین ۲ تا ۸۰ کاراکتر باشد.",
      statusCode: 400,
    });
  }

  const suggestions =
    await storefrontModule.searchSuggestions.execute(validation.data);

  return successResponse(suggestions);
});
