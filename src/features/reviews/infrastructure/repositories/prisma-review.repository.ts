import { prisma } from "@/shared/database/prisma";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

import type {
  ReviewRepository,
  CreateReviewInput,
  ListReviewsInput,
} from "../../domain/repositories/review.repository";
import type {
  ReviewEntity,
  ReviewStatus,
} from "../../domain/entities/review.entity";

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
    const product = await prisma.product.findFirst({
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

    let isVerifiedPurchase = false;

    if (input.orderItemId) {
      const orderItem = await prisma.orderItem.findUnique({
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
          message: "برای این قلم سفارش، قبلاً دیدگاه ثبت شده است.",
          statusCode: 409,
        });
      }

      isVerifiedPurchase = true;
    }

    try {
      return await prisma.review.create({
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
    } catch (error) {
      if (isPrismaErrorCode(error, "P2002")) {
        throw new AppError({
          code: ERROR_CODES.CONFLICT,
          message: "برای این قلم سفارش، قبلاً دیدگاه ثبت شده است.",
          statusCode: 409,
        });
      }

      throw error;
    }
  }

  async findPublicByProduct(
    productId: string,
    page: number,
    limit: number,
  ): Promise<ReviewListResult> {
    const where = {
      productId,
      status: "APPROVED" as const,
    };

    const [items, totalItems] = await prisma.$transaction([
      prisma.review.findMany({
        where,
        include: {
          user: {
            select: { name: true },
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