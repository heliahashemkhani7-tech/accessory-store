import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "ساختار اطلاعات ارسال‌شده معتبر نیست.",
        statusCode: 400,
      });
    }

    throw error;
  }
}