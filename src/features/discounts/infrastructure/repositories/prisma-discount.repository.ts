import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";

import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

import {
  cartInclude,
  toCartEntity,
} from "@/features/cart/presentation/mappers/cart.mapper";

import { validateCoupon } from "../services/validate-coupon";

import type {
  DiscountRepository,
  CreateDiscountInput,
  UpdateDiscountInput,
  DiscountFilters,
  CreateCouponInput,
  UpdateCouponInput,
  ValidateCouponInput,
} from "../../domain/repositories/discount.repository";

import type {
  DiscountEntity,
} from "../../domain/entities/discount.entity";

import type {
  CouponEntity,
} from "../../domain/entities/coupon.entity";

type DiscountWithCounts = Prisma.DiscountGetPayload<{
  include: {
    _count: {
      select: {
        coupons: true;
        usages: true;
      };
    };
  };
}>;

function notFound(message: string) {
  return new AppError({
    code: ERROR_CODES.NOT_FOUND,
    message,
    statusCode: 404,
  });
}

function conflict(message: string) {
  return new AppError({
    code: ERROR_CODES.CONFLICT,
    message,
    statusCode: 409,
  });
}

function toDiscountEntity(
  discount: DiscountWithCounts,
): DiscountEntity {
  return {
    id: discount.id,
    name: discount.name,
    description: discount.description,
    type: discount.type,
    value: discount.value.toNumber(),
    minOrderAmount: discount.minOrderAmount?.toNumber() ?? null,
    maxDiscountAmount: discount.maxDiscountAmount?.toNumber() ?? null,
    usageLimit: discount.usageLimit,
    perUserLimit: discount.perUserLimit,
    startsAt: discount.startsAt,
    endsAt: discount.endsAt,
    isActive: discount.isActive,
    couponCount: discount._count.coupons,
    usageCount: discount._count.usages,
    createdAt: discount.createdAt,
    updatedAt: discount.updatedAt,
  };
}

function toCouponEntity(coupon: {
  id: string;
  discountId: string;
  code: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): CouponEntity {
  return {
    id: coupon.id,
    discountId: coupon.discountId,
    code: coupon.code,
    isActive: coupon.isActive,
    createdAt: coupon.createdAt,
    updatedAt: coupon.updatedAt,
  };
}

function handlePrismaError(error: unknown): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    throw conflict("این کد یا مقدار از قبل در سیستم ثبت شده است.");
  }

  throw error;
}

export class PrismaDiscountRepository implements DiscountRepository {
  // Discount management

  async createDiscount(data: CreateDiscountInput) {
    try {
      const discount = await prisma.discount.create({
        data,
        include: {
          _count: {
            select: {
              coupons: true,
              usages: true,
            },
          },
        },
      });

      return toDiscountEntity(discount);
    } catch (error) {
      handlePrismaError(error);
    }
  }

  async findDiscountById(id: string) {
    const discount = await prisma.discount.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            coupons: true,
            usages: true,
          },
        },
      },
    });

    return discount ? toDiscountEntity(discount) : null;
  }

  async findDiscounts(filters: DiscountFilters) {
    const {
      search,
      type,
      isActive,
      page = 1,
      limit = 10,
    } = filters;

    const where: Prisma.DiscountWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
        ],
      }),
      ...(type && { type }),
      ...(isActive !== undefined && { isActive }),
    };

    const [discounts, total] = await prisma.$transaction([
      prisma.discount.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              coupons: true,
              usages: true,
            },
          },
        },
      }),
      prisma.discount.count({ where }),
    ]);

    return {
      items: discounts.map(toDiscountEntity),
      total,
    };
  }

  async updateDiscount(id: string, data: UpdateDiscountInput) {
    try {
      const discount = await prisma.discount.update({
        where: { id },
        data,
        include: {
          _count: {
            select: {
              coupons: true,
              usages: true,
            },
          },
        },
      });

      return toDiscountEntity(discount);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw notFound("تخفیف موردنظر پیدا نشد.");
      }

      handlePrismaError(error);
    }
  }

  async deactivateDiscount(id: string) {
    try {
      await prisma.discount.update({
        where: { id },
        data: { isActive: false },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw notFound("تخفیف موردنظر پیدا نشد.");
      }

      throw error;
    }
  }

  // Coupon management

  async createCoupon(data: CreateCouponInput) {
    try {
      const discount = await prisma.discount.findUnique({
        where: { id: data.discountId },
        select: { id: true },
      });

      if (!discount) {
        throw notFound("تخفیف موردنظر پیدا نشد.");
      }

      const coupon = await prisma.coupon.create({
        data: {
          ...data,
          code: data.code.trim().toUpperCase(),
        },
      });

      return toCouponEntity(coupon);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      handlePrismaError(error);
    }
  }

  async findCouponsByDiscountId(discountId: string) {
    const discount = await prisma.discount.findUnique({
      where: { id: discountId },
      select: { id: true },
    });

    if (!discount) {
      throw notFound("تخفیف موردنظر پیدا نشد.");
    }

    const coupons = await prisma.coupon.findMany({
      where: { discountId },
      orderBy: { createdAt: "desc" },
    });

    return coupons.map(toCouponEntity);
  }

  async updateCoupon(id: string, data: UpdateCouponInput) {
    try {
      const coupon = await prisma.coupon.update({
        where: { id },
        data: {
          ...data,
          ...(data.code !== undefined && {
            code: data.code.trim().toUpperCase(),
          }),
        },
      });

      return toCouponEntity(coupon);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw notFound("کد تخفیف موردنظر پیدا نشد.");
      }

      handlePrismaError(error);
    }
  }

  async deactivateCoupon(id: string) {
    try {
      await prisma.coupon.update({
        where: { id },
        data: { isActive: false },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw notFound("کد تخفیف موردنظر پیدا نشد.");
      }

      throw error;
    }
  }

  // Coupon validation

  async validateCoupon(input: ValidateCouponInput) {
    return prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId: input.userId },
        include: cartInclude,
      });

      if (!cart || cart.items.length === 0) {
        throw conflict("سبد خرید شما خالی است.");
      }

      const cartEntity = toCartEntity(cart);

      if (cartEntity.items.some((item) => !item.isAvailable)) {
        throw conflict(
          "یک یا چند محصول سبد خرید موجود یا قابل سفارش نیست.",
        );
      }

      const hasActiveDirectDiscount = cartEntity.items.some(
        (item) => item.hasActiveDirectDiscount,
      );

      return validateCoupon(tx, {
        code: input.code,
        userId: input.userId,
        subtotal: cartEntity.totalPrice,
        hasActiveDirectDiscount,
      });
    });
  }
}