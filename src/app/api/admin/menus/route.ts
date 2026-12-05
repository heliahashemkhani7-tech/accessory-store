import { NextRequest } from "next/server";
import { menuModule } from "@/features/content/menu.module";
import { createMenuSchema } from "@/features/content/presentation/schemas/menu.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  return successResponse(await menuModule.list(true));
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = createMenuSchema.safeParse(await request.json());

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Invalid menu data.",
      statusCode: 400,
    });
  }

  const menu = await menuModule.create(validation.data);

  return successResponse(menu, "Menu created successfully.", 201);
});
