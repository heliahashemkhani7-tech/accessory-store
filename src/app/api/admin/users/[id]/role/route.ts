import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { usersModule } from "@/features/users/users.module";
import { changeUserRoleSchema } from "@/features/users/presentation/schemas/user.schema";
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
    const session = await requireAdmin();
    const { id } = await context.params;
    const body = await parseJsonBody(request);

    const validation = changeUserRoleSchema.safeParse(body);

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "نقش انتخاب‌شده معتبر نیست.",
        statusCode: 400,
      });
    }

    const user = await usersModule.changeUserRole.execute(
      id,
      validation.data.role,
      session.user.id,
    );

    return successResponse(user);
  },
);