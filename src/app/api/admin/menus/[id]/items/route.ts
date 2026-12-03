import { NextRequest } from "next/server";
import { z } from "zod";
import { menuModule } from "@/features/content/menu.module";
import { createMenuItemSchema } from "@/features/content/presentation/schemas/menu.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const POST = withApiHandler(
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

    const validation = createMenuItemSchema.safeParse(await request.json());

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid menu item data.",
        statusCode: 400,
      });
    }

    const item = await menuModule.createItem(id, validation.data);

    return successResponse(item, "Menu item created successfully.", 201);
  },
);
