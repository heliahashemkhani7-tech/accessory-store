import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { usersModule } from "@/features/users/users.module";
import { updateMyProfileSchema } from "@/features/users/presentation/schemas/profile.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const session = await requireAuth();
  const profile = await usersModule.getMyProfile.execute(session.user.id);

  return successResponse(profile);
});

export const PATCH = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();
  const validation = updateMyProfileSchema.safeParse(
    await parseJsonBody(request),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: validation.error.issues[0]?.message || "اطلاعات پروفایل نامعتبر است.",
      statusCode: 400,
    });
  }

  const profile = await usersModule.updateMyProfile.execute({
    userId: session.user.id,
    name: validation.data.name,
  });

  return successResponse(profile, "اطلاعات حساب با موفقیت به‌روز شد.");
});