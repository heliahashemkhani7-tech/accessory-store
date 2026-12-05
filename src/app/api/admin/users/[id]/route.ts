import { NextRequest } from "next/server";
import { usersModule } from "@/features/users/users.module";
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
    const user = await usersModule.getUserDetails.execute(id);

    if (!user) {
      throw new AppError({
        code: ERROR_CODES.NOT_FOUND,
        message: "کاربر موردنظر پیدا نشد.",
        statusCode: 404,
      });
    }

    return successResponse(user);
  },
);