import { NextResponse } from "next/server";
import { AppError } from "./app-error";
import { ERROR_CODES } from "./error-codes";

export function handleApiError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        code: error.code,
      },
      { status: error.statusCode },
    );
  }

  console.error("Unexpected API error:", error);

  return NextResponse.json(
    {
      success: false,
      message: "خطای داخلی سرور رخ داده است.",
      code: ERROR_CODES.INTERNAL_SERVER_ERROR,
    },
    { status: 500 },
  );
}
