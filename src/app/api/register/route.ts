import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

import { registerSchema } from "@/features/identity/presentation/schemas/auth.schema";
import { prisma } from "@/shared/database/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "اطلاعات واردشده معتبر نیست.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { name, email, password } = validation.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "با این آدرس ایمیل قبلاً حساب کاربری ساخته شده است." },
        { status: 409 },
      );
    }

    const hashedPassword = await hash(password, 12);

    const user = await prisma.user.create({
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

    return NextResponse.json(
      {
        message: "حساب کاربری با موفقیت ساخته شد.",
        user,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[REGISTER_ERROR]", error);

    return NextResponse.json(
      { message: "خطای داخلی رخ داد. لطفاً دوباره تلاش کنید." },
      { status: 500 },
    );
  }
}