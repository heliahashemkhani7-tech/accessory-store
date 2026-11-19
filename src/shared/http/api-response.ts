import { NextResponse } from "next/server";
import type { ApiResponse } from "@/shared/types";

export function successResponse<T>(data: T, message?: string, status = 200) {
  const response: ApiResponse<T> = {
    success: true,
    data,
    ...(message && { message }),
  };

  return NextResponse.json(response, { status });
}
