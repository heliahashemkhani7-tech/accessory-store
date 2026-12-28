import { prisma } from "@/shared/database/prisma";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

import type {
  CreateShipmentInput,
  CreateShippingMethodInput,
  ShippingRepository,
  UpdateShipmentInput,
  UpdateShippingMethodInput,
} from "../../domain/repositories/shipping.repository";

import type {
  ShipmentEntity,
  ShippingMethodEntity,
} from "../../domain/entities/shipping.entity";

function notFound(message = "اطلاعات ارسال موردنظر پیدا نشد.") {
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

function toMethodEntity(method: {
  id: string;
  name: string;
  description: string | null;
  baseCost: { toNumber(): number };
  deliveryMinDays: number;
  deliveryMaxDays: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): ShippingMethodEntity {
  return {
    ...method,
    baseCost: method.baseCost.toNumber(),
    deliveryMinDays: method.deliveryMinDays,
    deliveryMaxDays: method.deliveryMaxDays,
  };
}

function toShipmentEntity(shipment: {
  id: string;
  orderId: string;
  shippingMethodId: string | null;
  status: ShipmentEntity["status"];
  trackingCode: string | null;
  shippedAt: Date | null;
  deliveredAt: Date | null;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
  shippingMethod: {
    id: string;
    name: string;
    description: string | null;
    baseCost: { toNumber(): number };
    deliveryMinDays: number;
    deliveryMaxDays: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  } | null;
}): ShipmentEntity {
  return {
    ...shipment,
    shippingMethod: shipment.shippingMethod
      ? toMethodEntity(shipment.shippingMethod)
      : null,
  };
}

const shipmentInclude = {
  shippingMethod: true,
} as const;

const allowedShipmentTransitions: Record<
  ShipmentEntity["status"],
  ShipmentEntity["status"][]
> = {
  PENDING: ["PREPARING", "CANCELLED"],
  PREPARING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "RETURNED"],
  DELIVERED: [],
  RETURNED: [],
  CANCELLED: [],
};

export class PrismaShippingRepository implements ShippingRepository {
  async findMethods() {
    const methods = await prisma.shippingMethod.findMany({
      orderBy: { createdAt: "desc" },
    });

    return methods.map(toMethodEntity);
  }

  async createMethod(input: CreateShippingMethodInput) {
    const minDays = input.deliveryMinDays ?? 1;
    const maxDays = input.deliveryMaxDays ?? 3;

    if (minDays > maxDays) {
      throw conflict("Invalid delivery time range.");
    }

    const method = await prisma.shippingMethod.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        baseCost: input.baseCost,
        deliveryMinDays: input.deliveryMinDays ?? 1,
        deliveryMaxDays: input.deliveryMaxDays ?? 3,
        isActive: input.isActive ?? true,
      },
    });

    return toMethodEntity(method);
  }

  async updateMethod(input: UpdateShippingMethodInput) {
    const existing = await prisma.shippingMethod.findUnique({
      where: { id: input.id },
    });

    if (!existing) {
      throw notFound("روش ارسال موردنظر پیدا نشد.");
    }

    const minDays = input.deliveryMinDays ?? existing.deliveryMinDays;
    const maxDays = input.deliveryMaxDays ?? existing.deliveryMaxDays;
    if (minDays > maxDays) {
      throw conflict("Invalid delivery time range.");
    }

    const method = await prisma.shippingMethod.update({
      where: { id: input.id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.baseCost !== undefined
          ? { baseCost: input.baseCost }
          : {}),
        ...(input.deliveryMinDays !== undefined
          ? { deliveryMinDays: input.deliveryMinDays }
          : {}),
        ...(input.deliveryMaxDays !== undefined
          ? { deliveryMaxDays: input.deliveryMaxDays }
          : {}),
        ...(input.isActive !== undefined
          ? { isActive: input.isActive }
          : {}),
      },
    });

    return toMethodEntity(method);
  }

  async createShipment(input: CreateShipmentInput) {
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id
        FROM "Order"
        WHERE id = ${input.orderId}
        FOR UPDATE
      `;

      const order = await tx.order.findUnique({
        where: { id: input.orderId },
      });

      if (!order) {
        throw notFound("سفارش موردنظر پیدا نشد.");
      }

      if (order.status !== "PROCESSING") {
        throw conflict("فقط برای سفارش در حال پردازش می‌توان مرسوله ایجاد کرد.");
      }

      const existing = await tx.shipment.findFirst({
        where: { orderId: input.orderId },
      });

      if (existing) {
        throw conflict("برای این سفارش قبلاً مرسوله ایجاد شده است.");
      }

      if (
        order.shippingMethodId &&
        input.shippingMethodId &&
        order.shippingMethodId !== input.shippingMethodId
      ) {
        throw conflict("مرسوله باید با روش ارسال انتخاب‌شده هنگام ثبت سفارش مطابقت داشته باشد.");
      }

      const selectedMethodId =
        order.shippingMethodId ?? input.shippingMethodId ?? null;

      if (!selectedMethodId) {
        throw conflict("برای این سفارش روش ارسالی ثبت نشده است.");
      }

      const method = await tx.shippingMethod.findUnique({
        where: { id: selectedMethodId },
      });

      if (!method) {
        throw conflict("روش ارسال انتخاب‌شده دیگر وجود ندارد.");
      }

      const shipment = await tx.shipment.create({
        data: {
          orderId: input.orderId,
          shippingMethodId: selectedMethodId,
          trackingCode: input.trackingCode ?? null,
          note: input.note ?? null,
          status: "PENDING",
        },
        include: shipmentInclude,
      });

      return toShipmentEntity(shipment);
    });
  }
  async updateShipment(input: UpdateShipmentInput) {
    return prisma.$transaction(
      async (tx) => {
        const shipment = await tx.shipment.findFirst({
          where: { orderId: input.orderId },
        });

        if (!shipment) {
          throw notFound("مرسوله موردنظر پیدا نشد.");
        }

        const statusChanged = input.status !== shipment.status;

        if (
          statusChanged &&
          !allowedShipmentTransitions[shipment.status].includes(input.status)
        ) {
          throw conflict(
            `Shipment status cannot change from ${shipment.status} to ${input.status}.`,
          );
        }

        const terminalStatuses = [
          "DELIVERED",
          "RETURNED",
          "CANCELLED",
        ] as const;

        const currentStatusIsFinal = terminalStatuses.includes(
          shipment.status as (typeof terminalStatuses)[number],
        );

        const requestedTrackingCode =
          input.trackingCode === undefined
            ? undefined
            : input.trackingCode?.trim() || null;

        const trackingCodeChanged =
          requestedTrackingCode !== undefined &&
          requestedTrackingCode !== shipment.trackingCode;

        if (
          trackingCodeChanged &&
          (currentStatusIsFinal ||
            (statusChanged &&
              terminalStatuses.includes(
                input.status as (typeof terminalStatuses)[number],
              )))
        ) {
          throw conflict(
            "امکان تغییر کد رهگیری این مرسوله وجود ندارد؛ وضعیت مرسوله نهایی شده است.",
          );
        }

        if (trackingCodeChanged && !requestedTrackingCode) {
          throw conflict("کد رهگیری ثبت‌شده را نمی‌توان خالی کرد.");
        }

        if (
          input.status === "SHIPPED" &&
          !(
            requestedTrackingCode?.trim() ||
            shipment.trackingCode?.trim()
          )
        ) {
          throw conflict("پیش از ارسال مرسوله، ثبت کد رهگیری الزامی است.");
        }

        const now = new Date();

        const shipmentUpdated = await tx.shipment.updateMany({
          where: {
            id: shipment.id,
            status: shipment.status,
            trackingCode: shipment.trackingCode,
          },
          data: {
            ...(statusChanged ? { status: input.status } : {}),
            ...(trackingCodeChanged
              ? { trackingCode: requestedTrackingCode }
              : {}),
            ...(input.note !== undefined ? { note: input.note } : {}),
            ...(statusChanged && input.status === "SHIPPED"
              ? { shippedAt: now }
              : {}),
            ...(statusChanged && input.status === "DELIVERED"
              ? { deliveredAt: now }
              : {}),
          },
        });

        if (shipmentUpdated.count !== 1) {
          throw conflict("این مرسوله هم‌زمان توسط درخواست دیگری تغییر کرده است.");
        }

        if (trackingCodeChanged && requestedTrackingCode) {
          await tx.shipmentTrackingHistory.create({
            data: {
              shipmentId: shipment.id,
              changedById: input.changedById,
              oldTrackingCode: shipment.trackingCode || "ثبت نشده",
              newTrackingCode: requestedTrackingCode,
              reason:
                input.reason?.trim() ||
                "به‌روزرسانی کد رهگیری توسط مدیر",
            },
          });
        }

        if (
          statusChanged &&
          (input.status === "SHIPPED" ||
            input.status === "DELIVERED")
        ) {
          const orderStatus =
            input.status === "SHIPPED" ? "SHIPPED" : "DELIVERED";

          const expectedStatus =
            input.status === "SHIPPED" ? "PROCESSING" : "SHIPPED";

          const orderUpdated = await tx.order.updateMany({
            where: {
              id: input.orderId,
              status: expectedStatus,
            },
            data: { status: orderStatus },
          });

          if (orderUpdated.count !== 1) {
            throw conflict(
              "وضعیت سفارش با تغییر وضعیت مرسوله مطابقت ندارد.",
            );
          }
        }

        const updatedShipment = await tx.shipment.findUnique({
          where: { id: shipment.id },
          include: shipmentInclude,
        });

        if (!updatedShipment) {
          throw notFound("مرسوله موردنظر پیدا نشد.");
        }

        return toShipmentEntity(updatedShipment);
      },
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );
  }
  async findShipment(orderId: string): Promise<ShipmentEntity | null> {
    const shipment = await prisma.shipment.findFirst({
      where: { orderId },
      include: shipmentInclude,
    });

    if (!shipment) {
      return null;
    }

    return toShipmentEntity(shipment);
  }
}

