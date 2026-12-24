import { prisma } from "@/shared/database/prisma";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

import type {
  ReviewRepository,
  CreateReviewInput,
  ListReviewsInput,
  UpdateAdminReviewInput,
  CreateReviewReportInput,
  ListReviewReportsInput,
  ListPublicReviewsInput,
} from "../../domain/repositories/review.repository";
import type {
  ReviewEntity,
  ReviewStatus,
} from "../../domain/entities/review.entity";
import type {
  ReviewReportEntity,
  ReviewReportStatus,
} from "../../domain/entities/review-report.entity";

type ReviewListResult = {
  items: ReviewEntity[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
};

function createPagination(
  page: number,
  limit: number,
  totalItems: number,
) {
  return {
    page,
    limit,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
}

function isPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

export class PrismaReviewRepository implements ReviewRepository {
  async create(input: CreateReviewInput): Promise<ReviewEntity> {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const product = await tx.product.findFirst({
            where: {
              id: input.productId,
              status: "ACTIVE",
            },
            select: { id: true },
          });

          if (!product) {
            throw new AppError({
              code: ERROR_CODES.NOT_FOUND,
              message: "محصول فعال موردنظر پیدا نشد.",
              statusCode: 404,
            });
          }

          const existingReview = await tx.review.findFirst({
            where: {
              userId: input.userId,
              productId: input.productId,
            },
            select: { id: true },
          });

          if (existingReview) {
            throw new AppError({
              code: ERROR_CODES.CONFLICT,
              message: "برای این محصول قبلاً دیدگاه ثبت کرده‌اید.",
              statusCode: 409,
            });
          }

          let isVerifiedPurchase = false;

          if (input.orderItemId) {
            const orderItem = await tx.orderItem.findUnique({
              where: { id: input.orderItemId },
              include: {
                order: {
                  select: {
                    userId: true,
                    status: true,
                  },
                },
                review: {
                  select: { id: true },
                },
              },
            });

            if (!orderItem || orderItem.order.userId !== input.userId) {
              throw new AppError({
                code: ERROR_CODES.NOT_FOUND,
                message: "قلم سفارش موردنظر پیدا نشد.",
                statusCode: 404,
              });
            }

            if (orderItem.productId !== input.productId) {
              throw new AppError({
                code: ERROR_CODES.CONFLICT,
                message: "قلم سفارش انتخاب‌شده متعلق به این محصول نیست.",
                statusCode: 409,
              });
            }

            if (orderItem.order.status !== "DELIVERED") {
              throw new AppError({
                code: ERROR_CODES.CONFLICT,
                message: "ثبت دیدگاه تأییدشده فقط برای سفارش‌های تحویل‌شده امکان‌پذیر است.",
                statusCode: 409,
              });
            }

            if (orderItem.review) {
              throw new AppError({
                code: ERROR_CODES.CONFLICT,
                message: "برای این محصول قبلاً دیدگاه ثبت کرده‌اید.",
                statusCode: 409,
              });
            }

            isVerifiedPurchase = true;
          }

          return await tx.review.create({
            data: {
              userId: input.userId,
              productId: input.productId,
              orderItemId: input.orderItemId ?? null,
              rating: input.rating,
              title: input.title ?? null,
              comment: input.comment,
              status: "PENDING",
              isVerifiedPurchase,
            },
          });
        },
        {
          isolationLevel: "Serializable",
        },
      );
    } catch (error) {
      if (
        isPrismaErrorCode(error, "P2002") ||
        isPrismaErrorCode(error, "P2034")
      ) {
        throw new AppError({
          code: ERROR_CODES.CONFLICT,
          message: "برای این محصول قبلاً دیدگاه ثبت کرده‌اید یا درخواست هم‌زمانی وجود داشته است. لطفاً دوباره بررسی کنید.",
          statusCode: 409,
        });
      }

      throw error;
    }
  }
  async findPublicByProduct(
    input: ListPublicReviewsInput,
  ) {
    const where = {
      productId: input.productId,
      status: "APPROVED" as const,
      ...(input.verifiedOnly ? { isVerifiedPurchase: true } : {}),
    };

    const approvedWhere = {
      productId: input.productId,
      status: "APPROVED" as const,
    };

    const orderBy = {
      newest: [{ createdAt: "desc" as const }],
      oldest: [{ createdAt: "asc" as const }],
      highest: [
        { rating: "desc" as const },
        { createdAt: "desc" as const },
      ],
      lowest: [
        { rating: "asc" as const },
        { createdAt: "desc" as const },
      ],
    }[input.sort];

    const [items, totalItems, summary] = await prisma.$transaction([
      prisma.review.findMany({
        where,
        include: {
          user: {
            select: { name: true },
          },
        },
        orderBy,
        skip: (input.page - 1) * input.limit,
        take: input.limit,
      }),
      prisma.review.count({ where }),
      prisma.review.aggregate({
        where: approvedWhere,
        _count: { _all: true },
        _avg: { rating: true },
      }),
    ]);

    return {
      items,
      pagination: createPagination(
        input.page,
        input.limit,
        totalItems,
      ),
      summary: {
        totalReviews: summary._count._all,
        averageRating: summary._avg.rating ?? 0,
      },
    };
  }

  async findByUser(
    userId: string,
    page: number,
    limit: number,
  ): Promise<ReviewListResult> {
    const where = { userId };

    const [items, totalItems] = await prisma.$transaction([
      prisma.review.findMany({
        where,
        include: {
          product: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.review.count({ where }),
    ]);

    return {
      items,
      pagination: createPagination(page, limit, totalItems),
    };
  }

  async findMany(
    input: ListReviewsInput,
  ): Promise<ReviewListResult> {
    const where = {
      ...(input.status ? { status: input.status } : {}),
      ...(input.productId ? { productId: input.productId } : {}),
    };

    const [items, totalItems] = await prisma.$transaction([
      prisma.review.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          product: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (input.page - 1) * input.limit,
        take: input.limit,
      }),
      prisma.review.count({ where }),
    ]);

    return {
      items,
      pagination: createPagination(
        input.page,
        input.limit,
        totalItems,
      ),
    };
  }
  async updateContentByAdmin(
    input: UpdateAdminReviewInput,
  ): Promise<ReviewEntity> {
    try {
      return await prisma.review.update({
        where: { id: input.id },
        data: {
          rating: input.rating,
          title: input.title ?? null,
          comment: input.comment,
        },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2025")) {
        throw new AppError({
          code: ERROR_CODES.NOT_FOUND,
          message: "دیدگاه موردنظر پیدا نشد.",
          statusCode: 404,
        });
      }

      throw error;
    }
  }
  async updateStatus(
    id: string,
    status: ReviewStatus,
  ): Promise<ReviewEntity> {
    try {
      return await prisma.review.update({
        where: { id },
        data: { status },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2025")) {
        throw new AppError({
          code: ERROR_CODES.NOT_FOUND,
          message: "دیدگاه موردنظر پیدا نشد.",
          statusCode: 404,
        });
      }

      throw error;
    }
  }


  async createReport(
    input: CreateReviewReportInput,
  ): Promise<ReviewReportEntity> {
    const review = await prisma.review.findUnique({
      where: { id: input.reviewId },
      select: { id: true, userId: true },
    });

    if (!review) {
      throw new AppError({
        code: ERROR_CODES.NOT_FOUND,
        message: "دیدگاه موردنظر پیدا نشد.",
        statusCode: 404,
      });
    }

    if (review.userId === input.reporterId) {
      throw new AppError({
        code: ERROR_CODES.FORBIDDEN,
        message: "امکان گزارش دیدگاه خودتان وجود ندارد.",
        statusCode: 403,
      });
    }

    try {
      return await prisma.reviewReport.create({
        data: {
          reviewId: input.reviewId,
          reporterId: input.reporterId,
          reason: input.reason,
        },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2002")) {
        throw new AppError({
          code: ERROR_CODES.CONFLICT,
          message: "شما قبلاً این دیدگاه را گزارش کرده‌اید.",
          statusCode: 409,
        });
      }

      throw error;
    }
  }

  async findReports(input: ListReviewReportsInput) {
    const where = input.status ? { status: input.status } : {};

    const [items, totalItems] = await prisma.$transaction([
      prisma.reviewReport.findMany({
        where,
        include: {
          reporter: {
            select: { id: true, name: true, email: true },
          },
          review: {
            include: {
              user: {
                select: { id: true, name: true, email: true },
              },
              product: {
                select: { id: true, name: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (input.page - 1) * input.limit,
        take: input.limit,
      }),
      prisma.reviewReport.count({ where }),
    ]);

    return {
      items,
      pagination: createPagination(
        input.page,
        input.limit,
        totalItems,
      ),
    };
  }

  async updateReportStatus(
    id: string,
    status: ReviewReportStatus,
  ): Promise<ReviewReportEntity> {
    try {
      return await prisma.reviewReport.update({
        where: { id },
        data: { status },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2025")) {
        throw new AppError({
          code: ERROR_CODES.NOT_FOUND,
          message: "گزارش موردنظر پیدا نشد.",
          statusCode: 404,
        });
      }

      throw error;
    }
  }
  async delete(id: string): Promise<ReviewEntity> {
    try {
      return await prisma.review.delete({
        where: { id },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2025")) {
        throw new AppError({
          code: ERROR_CODES.NOT_FOUND,
          message: "دیدگاه موردنظر پیدا نشد.",
          statusCode: 404,
        });
      }

      throw error;
    }
  }
}