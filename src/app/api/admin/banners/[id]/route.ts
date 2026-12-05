import { NextRequest } from "next/server";
import { bannerModule } from "@/features/content/banner.module";
import { updateBannerSchema } from "@/features/content/presentation/schemas/banner.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const validation = updateBannerSchema.safeParse(await request.json());

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid banner data.",
        statusCode: 400,
      });
    }

    const banner = await bannerModule.update(id, validation.data);

    return successResponse(banner, "Banner updated successfully.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const banner = await bannerModule.delete(id);

    return successResponse(banner, "Banner deleted successfully.");
  },
);