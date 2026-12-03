import { NextRequest } from "next/server";
import { z } from "zod";
import { menuModule } from "@/features/content/menu.module";
import { updateMenuSchema } from "@/features/content/presentation/schemas/menu.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid menu ID.",
        statusCode: 400,
      });
    }

    return successResponse(await menuModule.getById(id));
  },
);

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid menu ID.",
        statusCode: 400,
      });
    }

    const validation = updateMenuSchema.safeParse(await request.json());

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid menu data.",
        statusCode: 400,
      });
    }

    const menu = await menuModule.update(id, validation.data);

    return successResponse(menu, "Menu updated successfully.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid menu ID.",
        statusCode: 400,
      });
    }

    const menu = await menuModule.delete(id);

    return successResponse(menu, "Menu deleted successfully.");
  },
);
