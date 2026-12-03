import { NextRequest } from "next/server";
import { z } from "zod";
import { menuModule } from "@/features/content/menu.module";
import { updateMenuItemSchema } from "@/features/content/presentation/schemas/menu.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string; itemId: string }>;
};

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id, itemId } = await context.params;

    if (
      !z.string().trim().min(1).safeParse(id).success ||
      !z.string().trim().min(1).safeParse(itemId).success
    ) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid menu or menu item ID.",
        statusCode: 400,
      });
    }

    const validation = updateMenuItemSchema.safeParse(
      await request.json(),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid menu item data.",
        statusCode: 400,
      });
    }

    const item = await menuModule.updateItem(
      id,
      itemId,
      validation.data,
    );

    return successResponse(item, "Menu item updated successfully.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id, itemId } = await context.params;

    if (
      !z.string().trim().min(1).safeParse(id).success ||
      !z.string().trim().min(1).safeParse(itemId).success
    ) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid menu or menu item ID.",
        statusCode: 400,
      });
    }

    const item = await menuModule.deleteItem(id, itemId);

    return successResponse(item, "Menu item deleted successfully.");
  },
);
