import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

import { registerSchema } from "@/features/identity/presentation/schemas/auth.schema";
import { prisma } from "@/shared/database/prisma";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { withApiHandler } from "@/shared/http/api-handler";
import { parseJsonBody } from "@/shared/http/parse-json-body";

export const POST = withApiHandler(async (request: Request) => {
  const body = await parseJsonBody(request);
  const validation = registerSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        message: "اطلاعات واردشده معتبر نیست.",
        errors: validation.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { name, email, password } = validation.data;

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError({
      code: ERROR_CODES.CONFLICT,
      message: "با این آدرس ایمیل قبلاً حساب کاربری ساخته شده است.",
      statusCode: 409,
    });
  }

  const hashedPassword = await hash(password, 12);

  let user;

  try {
    user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new AppError({
        code: ERROR_CODES.CONFLICT,
        message: "با این آدرس ایمیل قبلاً حساب کاربری ساخته شده است.",
        statusCode: 409,
      });
    }

    throw error;
  }

  return NextResponse.json(
    {
      message: "حساب کاربری با موفقیت ساخته شد.",
      user,
    },
    { status: 201 },
  );
});