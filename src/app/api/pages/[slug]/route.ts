import { NextRequest } from "next/server";
import { z } from "zod";
import { pageModule } from "@/features/content/page.module";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    const { slug } = await context.params;

    if (!z.string().trim().min(1).safeParse(slug).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه متنی صفحه معتبر نیست.",
        statusCode: 400,
      });
    }

    return successResponse(await pageModule.getPublishedBySlug(slug));
  },
);
