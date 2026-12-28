import { randomUUID } from "node:crypto";

import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";

import type {
  CreateOrderInput,
  GetOrderInput,
  ListOrdersInput,
  OrderDetails,
  OrderRepository,
  UpdateOrderStatusInput,
} from "../../domain/repositories/order.repository";

import type {
  OrderStatus,
  PaginatedOrders,
} from "../../domain/entities/order.entity";

import {
  orderInclude,
  toOrderEntity,
} from "../../presentation/mappers/order.mapper";

import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { validateCoupon } from "@/features/discounts/infrastructure/services/validate-coupon";

type TransactionClient = Prisma.TransactionClient;

const orderListInclude = orderInclude;

function notFound(message = "سفارش موردنظر پیدا نشد.") {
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

function getOrderNumber() {
  return `ORD-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function getOrderWhere(filters: ListOrdersInput): Prisma.OrderWhereInput {
  return {
    ...(filters.statuses?.length
      ? { status: { in: filters.statuses } }
      : filters.status
        ? { status: filters.status }
        : {}),
    ...(filters.search
      ? {
          orderNumber: {
            contains: filters.search,
          },
        }
      : {}),
  };
}

function getPagination(
  page = 1,
  limit = 10,
  totalItems: number,
): PaginatedOrders["pagination"] {
  return {
    page,
    limit,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
}

async function reserveInventory(
  tx: TransactionClient,
  variantId: string,
  quantity: number,
  orderId: string,
) {
  const affected = await tx.$executeRaw`
    UPDATE "Inventory"
    SET "reservedQuantity" = "reservedQuantity" + ${quantity}
    WHERE "variantId" = ${variantId}
      AND quantity - "reservedQuantity" >= ${quantity}
  `;

  if (affected !== 1) {
    throw conflict("موجودی محصول برای ثبت این سفارش کافی نیست.");
  }

  await tx.inventoryLog.create({
    data: {
      inventory: { connect: { variantId } },
      type: "RESERVATION",
      quantity,
      note: "رزرو موجودی برای سفارش",
      referenceId: orderId,
    },
  });
}

async function releaseInventory(
  tx: TransactionClient,
  variantId: string,
  quantity: number,
  orderId: string,
) {
  const affected = await tx.$executeRaw`
    UPDATE "Inventory"
    SET "reservedQuantity" = "reservedQuantity" - ${quantity}
    WHERE "variantId" = ${variantId}
      AND "reservedQuantity" >= ${quantity}
  `;

  if (affected !== 1) {
    throw conflict("موجودی رزروشده برای آزادسازی کافی نیست.");
  }

  await tx.inventoryLog.create({
    data: {
      inventory: { connect: { variantId } },
      type: "RELEASE",
      quantity,
      note: "آزادسازی موجودی به دلیل لغو سفارش",
      referenceId: orderId,
    },
  });
}

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED"],
  CONFIRMED: ["PROCESSING"],
  PROCESSING: [],
  SHIPPED: [],
  DELIVERED: [],
  CANCELLED: [],
  REFUNDED: [],
};

export class PrismaOrderRepository implements OrderRepository {
  async create(input: CreateOrderInput) {
    return prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId: input.userId },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: {
                    select: {
                      id: true,
                      name: true,
                      status: true,
                      preparationMinDays: true,
                      preparationMaxDays: true,
                    },
                  },
                  inventory: {
                    select: {
                      quantity: true,
                      reservedQuantity: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw conflict("سبد خرید شما خالی است.");
      }

      const orderId = randomUUID();
      const now = new Date();

      const orderItems: Array<{
        productId: string;
        variantId: string;
        productName: string;
        variantName: string | null;
        sku: string;
        unitPrice: number;
        quantity: number;
        totalPrice: number;
      }> = [];

      let subtotal = 0;
      let discountedSubtotal = 0;
      let hasAnyActiveDirectDiscount = false;

      for (const cartItem of cart.items) {
        const variant = cartItem.variant;

        if (!variant.isActive || variant.product.status !== "ACTIVE") {
          throw conflict(
            `محصول «${variant.product.name}» دیگر قابل سفارش نیست.`,
          );
        }

        const availableQuantity = variant.inventory
          ? variant.inventory.quantity - variant.inventory.reservedQuantity
          : 0;

        if (cartItem.quantity > availableQuantity) {
          throw conflict(
            `موجودی محصول «${variant.product.name}» برای تعداد درخواستی کافی نیست.`,
          );
        }

        const originalPrice = variant.price.toNumber();

        const hasActiveDiscount =
          variant.discountIsActive &&
          variant.discountPrice !== null &&
          variant.discountStartsAt !== null &&
          variant.discountEndsAt !== null &&
          variant.discountStartsAt <= now &&
          variant.discountEndsAt >= now &&
          variant.discountPrice.lessThan(variant.price);

        if (hasActiveDiscount) {
          hasAnyActiveDirectDiscount = true;
        }

        const unitPrice = hasActiveDiscount
          ? variant.discountPrice!.toNumber()
          : originalPrice;

        const originalTotalPrice = originalPrice * cartItem.quantity;
        const totalPrice = unitPrice * cartItem.quantity;

        subtotal += originalTotalPrice;
        discountedSubtotal += totalPrice;

        orderItems.push({
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          variantName: variant.name,
          sku: variant.sku,
          unitPrice,
          quantity: cartItem.quantity,
          totalPrice,
        });
      }

      let couponDiscountAmount = 0;
      let appliedDiscountId: string | null = null;

      if (input.couponCode) {
        const couponResult = await validateCoupon(tx, {
          code: input.couponCode,
          userId: input.userId,
          subtotal,
          hasActiveDirectDiscount: hasAnyActiveDirectDiscount,
          lockUsage: true,
        });

        couponDiscountAmount = couponResult.couponDiscountAmount;
        appliedDiscountId = couponResult.discountId;
      }
      const shippingMethod = await tx.shippingMethod.findFirst({
        where: {
          id: input.shippingMethodId,
          isActive: true,
        },
      });

      if (!shippingMethod) {
        throw conflict("Shipping method is unavailable.");
      }

      const preparationMinDays = Math.max(
        0,
        ...cart.items.map((item) => item.variant.product.preparationMinDays),
      );
      const preparationMaxDays = Math.max(
        0,
        ...cart.items.map((item) => item.variant.product.preparationMaxDays),
      );

      const estimatedDeliveryMinDays =
        preparationMinDays + shippingMethod.deliveryMinDays;
      const estimatedDeliveryMaxDays =
        preparationMaxDays + shippingMethod.deliveryMaxDays;

      const directDiscountAmount = subtotal - discountedSubtotal;
      const discountAmount = directDiscountAmount + couponDiscountAmount;
      const shippingCost = shippingMethod.baseCost.toNumber();
      const total = discountedSubtotal - couponDiscountAmount + shippingCost;

      const order = await tx.order.create({
        data: {
          id: orderId,
          orderNumber: getOrderNumber(),
          userId: input.userId,
          status: "PENDING",
          subtotal,
          discountAmount,
          shippingCost,
          total,
          estimatedDeliveryMinDays,
          estimatedDeliveryMaxDays,
          discountId: appliedDiscountId,
          shippingMethodId: shippingMethod.id,
          note: input.note ?? null,
          shippingFullName: input.shippingFullName,
          shippingPhone: input.shippingPhone,
          shippingProvince: input.shippingProvince,
          shippingCity: input.shippingCity,
          shippingAddress: input.shippingAddress,
          shippingPostalCode: input.shippingPostalCode ?? null,
          items: {
            create: orderItems.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              productName: item.productName,
              variantName: item.variantName,
              sku: item.sku,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
              totalPrice: item.totalPrice,
            })),
          },
        },
        include: orderListInclude,
      });

      if (appliedDiscountId) {
        await tx.discountUsage.create({
          data: {
            discountId: appliedDiscountId,
            userId: input.userId,
            orderId: order.id,
          },
        });
      }

      for (const item of orderItems) {
        await reserveInventory(tx, item.variantId, item.quantity, order.id);
      }

      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return toOrderEntity(order);
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });
  }

  async findById(input: GetOrderInput): Promise<OrderDetails> {
    const order = await prisma.order.findFirst({
      where: {
        id: input.orderId,
        userId: input.userId,
      },
      include: {
        ...orderListInclude,
        payments: {
          include: {
            transactions: {
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!order) {
      throw notFound();
    }

    return {
      ...toOrderEntity(order),
      payments: order.payments.map((payment) => ({
        id: payment.id,
        amount: payment.amount.toNumber(),
        status: payment.status,
        provider: payment.provider,
        referenceId: payment.referenceId,
        trackingCode: payment.trackingCode,
        paidAt: payment.paidAt,
        createdAt: payment.createdAt,
        transactions: payment.transactions.map((transaction) => ({
          id: transaction.id,
          status: transaction.status,
          amount: transaction.amount.toNumber(),
          providerTransactionId: transaction.providerTransactionId,
          errorMessage: transaction.errorMessage,
          createdAt: transaction.createdAt,
        })),
      })),
    };
  }
  async findByIdForAdmin(orderId: string): Promise<OrderDetails> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        ...orderListInclude,
        payments: {
          include: {
            transactions: {
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!order) {
      throw notFound();
    }

    return {
      ...toOrderEntity(order),
      payments: order.payments.map((payment) => ({
        id: payment.id,
        amount: payment.amount.toNumber(),
        status: payment.status,
        provider: payment.provider,
        referenceId: payment.referenceId,
        trackingCode: payment.trackingCode,
        paidAt: payment.paidAt,
        createdAt: payment.createdAt,
        transactions: payment.transactions.map((transaction) => ({
          id: transaction.id,
          status: transaction.status,
          amount: transaction.amount.toNumber(),
          providerTransactionId: transaction.providerTransactionId,
          errorMessage: transaction.errorMessage,
          createdAt: transaction.createdAt,
        })),
      })),
    };
  }
  async findManyByUser(
    userId: string,
    filters: ListOrdersInput,
  ): Promise<PaginatedOrders> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;

    const where: Prisma.OrderWhereInput = {
      userId,
      ...getOrderWhere(filters),
    };

    const [orders, totalItems] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        include: orderListInclude,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      items: orders.map(toOrderEntity),
      pagination: getPagination(page, limit, totalItems),
    };
  }

  async findMany(filters: ListOrdersInput): Promise<PaginatedOrders> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const where = getOrderWhere(filters);

    const [orders, totalItems] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        include: orderListInclude,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      items: orders.map(toOrderEntity),
      pagination: getPagination(page, limit, totalItems),
    };
  }

  async updateStatus(input: UpdateOrderStatusInput) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: input.orderId },
        include: orderListInclude,
      });

      if (!order) {
        throw notFound();
      }

      if (!allowedTransitions[order.status].includes(input.status)) {
        throw conflict(
          `تغییر وضعیت سفارش از ${order.status} به ${input.status} مجاز نیست.`,
        );
      }

      const updated = await tx.order.updateMany({
        where: {
          id: input.orderId,
          status: order.status,
        },
        data: {
          status: input.status,
        },
      });

      if (updated.count !== 1) {
        throw conflict("وضعیت سفارش هم‌زمان تغییر کرده است. دوباره تلاش کنید.");
      }

      const result = await tx.order.findUnique({
        where: { id: input.orderId },
        include: orderListInclude,
      });

      if (!result) {
        throw notFound();
      }

      return toOrderEntity(result);
    });
  }

  async cancel(input: GetOrderInput) {
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id
        FROM "Order"
        WHERE id = ${input.orderId}
        FOR UPDATE
      `;

      const order = await tx.order.findFirst({
        where: {
          id: input.orderId,
          userId: input.userId,
        },
        include: {
          ...orderListInclude,
          payments: {
            include: {
              transactions: true,
            },
          },
        },
      });

      if (!order) {
        throw notFound();
      }

      const shipments = await tx.shipment.findMany({
        where: { orderId: order.id },
        select: { status: true },
      });

      if (shipments.length > 0) {
        throw conflict("برای این سفارش مرسوله ایجاد شده و دیگر قابل لغو نیست.");
      }

      if (!["PENDING", "CONFIRMED", "PROCESSING"].includes(order.status)) {
        throw conflict("این سفارش در وضعیت فعلی قابل لغو نیست.");
      }

      const updated = await tx.order.updateMany({
        where: {
          id: order.id,
          userId: input.userId,
          status: order.status,
        },
        data: {
          status: "CANCELLED",
        },
      });

      if (updated.count !== 1) {
        throw conflict("وضعیت سفارش هم‌زمان تغییر کرده است. دوباره تلاش کنید.");
      }

      await tx.shipment.updateMany({
        where: {
          orderId: order.id,
          status: { in: ["PENDING", "PREPARING"] },
        },
        data: {
          status: "CANCELLED",
        },
      });

      const hasSuccessfulPayment = order.payments.some(
        (payment) => payment.status === "SUCCESS",
      );

      for (const payment of order.payments) {
        if (payment.status === "SUCCESS") {
          const paymentUpdated = await tx.payment.updateMany({
            where: {
              id: payment.id,
              status: "SUCCESS",
            },
            data: {
              status: "REFUNDED",
            },
          });

          if (paymentUpdated.count !== 1) {
            throw conflict("وضعیت پرداخت هم‌زمان تغییر کرده است.");
          }

          await tx.paymentTransaction.create({
            data: {
              paymentId: payment.id,
              status: "REFUNDED",
              amount: payment.amount,
              providerTransactionId: randomUUID(),
            },
          });
        } else if (payment.status === "PENDING") {
          const paymentUpdated = await tx.payment.updateMany({
            where: {
              id: payment.id,
              status: "PENDING",
            },
            data: {
              status: "CANCELLED",
            },
          });

          if (paymentUpdated.count !== 1) {
            throw conflict("وضعیت پرداخت هم‌زمان تغییر کرده است.");
          }

          await tx.paymentTransaction.updateMany({
            where: {
              paymentId: payment.id,
              status: "PENDING",
            },
            data: {
              status: "CANCELLED",
              errorMessage: "سفارش توسط مشتری لغو شد.",
            },
          });
        }
      }

      for (const item of order.items) {
        if (!item.variantId) {
          continue;
        }

        if (hasSuccessfulPayment) {
          await tx.inventory.update({
            where: { variantId: item.variantId },
            data: {
              quantity: { increment: item.quantity },
              logs: {
                create: {
                  type: "INCREASE",
                  quantity: item.quantity,
                  note: "بازگشت موجودی بابت لغو سفارش و بازپرداخت",
                  referenceId: order.id,
                },
              },
            },
          });
        } else {
          await releaseInventory(tx, item.variantId, item.quantity, order.id);
        }
      }
      const result = await tx.order.findUnique({
        where: { id: order.id },
        include: orderListInclude,
      });

      if (!result) {
        throw notFound();
      }

      return toOrderEntity(result);
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });
  }
}
