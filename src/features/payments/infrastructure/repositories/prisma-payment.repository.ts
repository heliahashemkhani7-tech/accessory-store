import { randomUUID } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";

import { prisma } from "@/shared/database/prisma";

import type {
  CompleteMockPaymentInput,
  PaymentRepository,
  StartPaymentInput,
} from "../../domain/repositories/payment.repository";

import {
  OrderNotPayableError,
  PaymentInventoryUnavailableError,
  PaymentAlreadyCompletedError,
  PaymentAlreadySuccessfulError,
  PaymentNotFoundError,
} from "../../domain/errors/payment.errors";

import {
  paymentInclude,
  toPaymentEntity,
} from "../../presentation/mappers/payment.mapper";

export class PrismaPaymentRepository implements PaymentRepository {
  async start(input: StartPaymentInput) {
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
      });

      if (!order) {
        throw new PaymentNotFoundError(input.orderId);
      }

      if (order.status !== "PENDING") {
        throw new OrderNotPayableError();
      }

      const successfulPayment = await tx.payment.findFirst({
        where: {
          orderId: order.id,
          status: "SUCCESS",
        },
      });

      if (successfulPayment) {
        throw new PaymentAlreadySuccessfulError();
      }
      const pendingPayment = await tx.payment.findFirst({
        where: {
          orderId: order.id,
          status: "PENDING",
        },
        include: paymentInclude,
      });

      if (pendingPayment) {
        return toPaymentEntity(pendingPayment);
      }

      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          amount: order.total,
          status: "PENDING",
          provider: "MOCK",
          transactions: {
            create: {
              status: "PENDING",
              amount: order.total,
            },
          },
        },
        include: paymentInclude,
      });

      return toPaymentEntity(payment);
    });
  }

  async completeMock(input: CompleteMockPaymentInput) {
    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findFirst({
        where: {
          id: input.paymentId,
          order: {
            userId: input.userId,
          },
        },
        include: paymentInclude,
      });

      if (!payment) {
        throw new PaymentNotFoundError(input.paymentId);
      }

      await tx.$queryRaw`
        SELECT id
        FROM "Order"
        WHERE id = ${payment.orderId}
        FOR UPDATE
      `;

      if (payment.status !== "PENDING") {
        throw new PaymentAlreadyCompletedError();
      }

      const pendingTransaction = payment.transactions.find(
        (transaction) => transaction.status === "PENDING",
      );

      if (!pendingTransaction) {
        throw new PaymentAlreadyCompletedError();
      }

      if (input.outcome === "SUCCESS") {
        const orderUpdate = await tx.order.updateMany({
          where: {
            id: payment.orderId,
            status: "PENDING",
          },
          data: {
            status: "CONFIRMED",
          },
        });

        if (orderUpdate.count !== 1) {
          throw new OrderNotPayableError();
        }

        const orderItems = await tx.orderItem.findMany({
          where: {
            orderId: payment.orderId,
          },
          select: {
            variantId: true,
            quantity: true,
          },
        });

        if (orderItems.length === 0) {
          throw new PaymentInventoryUnavailableError();
        }

        const quantitiesByVariant = new Map<string, number>();

        for (const item of orderItems) {
          if (!item.variantId) {
            throw new PaymentInventoryUnavailableError();
          }

          const currentQuantity =
            quantitiesByVariant.get(item.variantId) ?? 0;

          quantitiesByVariant.set(
            item.variantId,
            currentQuantity + item.quantity,
          );
        }

        const sortedQuantities = [...quantitiesByVariant].sort(
          ([a], [b]) => a.localeCompare(b),
        );

        const requestedRows = sortedQuantities.map(
          ([variantId, quantity]) =>
            Prisma.sql`(${variantId}::text, ${quantity}::integer)`,
        );

        const updatedInventories = await tx.$queryRaw<
          Array<{ id: string; variantId: string }>
        >(Prisma.sql`
          WITH requested("variantId", "quantity") AS (
            VALUES ${Prisma.join(requestedRows)}
          )
          UPDATE "Inventory" AS inventory
          SET
            quantity = inventory.quantity - requested."quantity",
            "reservedQuantity" =
              inventory."reservedQuantity" - requested."quantity"
          FROM requested
          WHERE inventory."variantId" = requested."variantId"
            AND inventory.quantity >= requested."quantity"
            AND inventory."reservedQuantity" >= requested."quantity"
          RETURNING
            inventory.id,
            inventory."variantId" AS "variantId"
        `);

        if (updatedInventories.length !== sortedQuantities.length) {
          throw new PaymentInventoryUnavailableError();
        }

        await tx.inventoryLog.createMany({
          data: updatedInventories.map((inventory) => ({
            inventoryId: inventory.id,
            type: "DECREASE",
            quantity: quantitiesByVariant.get(inventory.variantId)!,
            note: "کسر موجودی بابت پرداخت موفق سفارش",
            referenceId: payment.orderId,
          })),
        });
      }

      const paymentUpdate = await tx.payment.updateMany({
        where: {
          id: payment.id,
          status: "PENDING",
        },
        data: {
          status: input.outcome,
          ...(input.outcome === "SUCCESS"
            ? {
                paidAt: new Date(),
                referenceId: randomUUID(),
                trackingCode: randomUUID().slice(0, 12).toUpperCase(),
              }
            : {}),
        },
      });

      if (paymentUpdate.count !== 1) {
        throw new PaymentAlreadyCompletedError();
      }

      const transactionUpdate = await tx.paymentTransaction.updateMany({
        where: {
          id: pendingTransaction.id,
          status: "PENDING",
        },
        data: {
          status: input.outcome,
          ...(input.outcome === "FAILED"
            ? {
                errorMessage: "پرداخت آزمایشی ناموفق بود.",
              }
            : {
                providerTransactionId: randomUUID(),
              }),
        },
      });

      if (transactionUpdate.count !== 1) {
        throw new PaymentAlreadyCompletedError();
      }

      const updatedPayment = await tx.payment.findUnique({
        where: {
          id: payment.id,
        },
        include: paymentInclude,
      });

      if (!updatedPayment) {
        throw new PaymentNotFoundError(payment.id);
      }

      return toPaymentEntity(updatedPayment);
    });
  }
}
