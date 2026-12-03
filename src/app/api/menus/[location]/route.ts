import { NextRequest } from "next/server";
import { z } from "zod";
import { menuModule } from "@/features/content/menu.module";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ location: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    const { location } = await context.params;

    if (!z.string().trim().min(1).safeParse(location).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid menu location.",
        statusCode: 400,
      });
    }

    return successResponse(
      await menuModule.getPublicByLocation(location),
    );
  },
);
