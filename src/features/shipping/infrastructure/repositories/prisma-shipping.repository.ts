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

function notFound(message = "Shipping information was not found.") {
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
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): ShippingMethodEntity {
  return {
    ...method,
    baseCost: method.baseCost.toNumber(),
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
    const method = await prisma.shippingMethod.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        baseCost: input.baseCost,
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
      throw notFound("Shipping method was not found.");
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
        FROM \`Order\`
        WHERE id = ${input.orderId}
        FOR UPDATE
      `;

      const order = await tx.order.findUnique({
        where: { id: input.orderId },
      });

      if (!order) {
        throw notFound("Order was not found.");
      }

      if (order.status !== "PROCESSING") {
        throw conflict("A shipment can only be created for an order in PROCESSING status.");
      }

      const existing = await tx.shipment.findFirst({
        where: { orderId: input.orderId },
      });

      if (existing) {
        throw conflict("A shipment already exists for this order.");
      }

      if (
        order.shippingMethodId &&
        input.shippingMethodId &&
        order.shippingMethodId !== input.shippingMethodId
      ) {
        throw conflict("Shipment must use the shipping method selected at checkout.");
      }

      const selectedMethodId =
        order.shippingMethodId ?? input.shippingMethodId ?? null;

      if (!selectedMethodId) {
        throw conflict("This order does not have a shipping method.");
      }

      const method = await tx.shippingMethod.findUnique({
        where: { id: selectedMethodId },
      });

      if (!method) {
        throw conflict("The selected shipping method no longer exists.");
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
    return prisma.$transaction(async (tx) => {
      const shipment = await tx.shipment.findFirst({
        where: { orderId: input.orderId },
      });

      if (!shipment) {
        throw notFound("Shipment was not found.");
      }

      if (
        !allowedShipmentTransitions[shipment.status].includes(input.status)
      ) {
        throw conflict(
          `Shipment status cannot change from ${shipment.status} to ${input.status}.`,
        );
      }

      if (input.status === "SHIPPED" && !(
        input.trackingCode?.trim() || shipment.trackingCode?.trim()
      )) {
        throw conflict("A tracking code is required before shipping.");
      }

      const now = new Date();

      const shipmentUpdated = await tx.shipment.updateMany({
        where: {
          id: shipment.id,
          status: shipment.status,
        },
        data: {
          status: input.status,
          ...(input.trackingCode !== undefined
            ? { trackingCode: input.trackingCode }
            : {}),
          ...(input.note !== undefined ? { note: input.note } : {}),
          ...(input.status === "SHIPPED" ? { shippedAt: now } : {}),
          ...(input.status === "DELIVERED" ? { deliveredAt: now } : {}),
        },
      });

      if (shipmentUpdated.count !== 1) {
        throw conflict("Shipment status was changed by another request.");
      }

      const updatedShipment = await tx.shipment.findUnique({
        where: { id: shipment.id },
        include: shipmentInclude,
      });

      if (!updatedShipment) {
        throw notFound("Shipment was not found.");
      }

      if (input.status === "SHIPPED" || input.status === "DELIVERED") {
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
          throw conflict("Order status does not match the shipment transition.");
        }
      }

      return toShipmentEntity(updatedShipment);
    });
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