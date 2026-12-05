import { auth } from "@/auth";
import { prisma } from "@/shared/database/prisma";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export async function requireAuth() {
  const session = await auth();

  if (!session?.user) {
    throw new AppError({
      code: ERROR_CODES.UNAUTHORIZED,
      message: "برای دسترسی به این بخش ابتدا وارد حساب کاربری شوید.",
      statusCode: 401,
    });
  }

  return session;
}

export async function requireAdmin() {
  const session = await requireAuth();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!user || user.role !== "ADMIN") {
    throw new AppError({
      code: ERROR_CODES.FORBIDDEN,
      message: "شما اجازه دسترسی به این بخش را ندارید.",
      statusCode: 403,
    });
  }

  return session;
}
