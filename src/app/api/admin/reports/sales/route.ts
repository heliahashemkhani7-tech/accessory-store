import { NextRequest } from "next/server";
import { z } from "zod";

import { PrismaSalesReportRepository } from "@/features/dashboard/infrastructure/repositories/prisma-sales-report.repository";
import { GetSalesReportUseCase } from "@/features/dashboard/application/use-cases/get-sales-report.use-case";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

const querySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const repository = new PrismaSalesReportRepository();
const getSalesReport = new GetSalesReportUseCase(repository);

export const GET = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = querySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "بازه زمانی گزارش معتبر نیست.",
      statusCode: 400,
    });
  }

  const from = new Date(`${validation.data.from}T00:00:00.000Z`);
  const to = new Date(`${validation.data.to}T00:00:00.000Z`);

  if (
    Number.isNaN(from.getTime()) ||
    Number.isNaN(to.getTime()) ||
    from >= to ||
    to.getTime() - from.getTime() > 366 * 24 * 60 * 60 * 1000
  ) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "بازه گزارش باید معتبر و حداکثر یک سال باشد.",
      statusCode: 400,
    });
  }

  const report = await getSalesReport.execute({
    from,
    to: new Date(to.getTime() + 24 * 60 * 60 * 1000),
  });

  return successResponse(report);
});
