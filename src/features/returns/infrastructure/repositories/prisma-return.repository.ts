import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

import type {
  RefundEntity,
  ReturnItemEntity,
  ReturnRequestEntity,
  ReturnRequestStatus,
} from "../../domain/entities/return-request.entity";

import type {
  CreateReturnRequestInput,
  ApproveReturnRequestInput,
  RejectReturnRequestInput,
  ReceiveReturnRequestInput,
  StartReturnInspectionInput,
  InspectReturnRequestInput,
  RecordRefundResultInput,
  SubmitReturnShipmentInput,
  ReturnRepository,
} from "../../domain/repositories/return.repository";

const RETURN_WINDOW_DAYS = 7;
const RETURN_WINDOW_MS = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;

const pendingStatuses = new Set([
  "REQUESTED",
  "APPROVED",
  "IN_TRANSIT",
  "RECEIVED",
  "INSPECTING",
]);

const acceptedStatuses = new Set([
  "ACCEPTED",
  "PARTIALLY_ACCEPTED",
  "REFUND_PENDING",
  "REFUNDED",
  "COMPLETED",
]);

const returnRequestInclude = {
  order: {
    select: {
      orderNumber: true,
    },
  },
  items: {
    include: {
      orderItem: {
        select: {
          productName: true,
          variantName: true,
          variantId: true,
          sku: true,
          unitPrice: true,
          quantity: true,
        },
      },
    },
  },
  refunds: {
    orderBy: {
      createdAt: "asc",
    },
  },
} satisfies Prisma.ReturnRequestInclude;

type ReturnRequestWithRelations = Prisma.ReturnRequestGetPayload<{
  include: typeof returnRequestInclude;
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

function toReturnItemEntity(
  item: ReturnRequestWithRelations["items"][number],
): ReturnItemEntity {
  return {
    id: item.id,
    orderItemId: item.orderItemId,
    productName: item.orderItem.productName,
    variantName: item.orderItem.variantName,
    sku: item.orderItem.sku,
    unitPrice: item.orderItem.unitPrice.toNumber(),
    purchasedQuantity: item.orderItem.quantity,
    requestedQuantity: item.requestedQuantity,
    acceptedQuantity: item.acceptedQuantity,
    condition: item.condition,
    inspectionNote: item.inspectionNote,
  };
}

function toRefundEntity(
  refund: ReturnRequestWithRelations["refunds"][number],
): RefundEntity {
  return {
    id: refund.id,
    amount: refund.amount.toNumber(),
    status: refund.status,
    processedAt: refund.processedAt,
    createdAt: refund.createdAt,
  };
}

function toReturnRequestEntity(
  request: ReturnRequestWithRelations,
): ReturnRequestEntity {
  return {
    id: request.id,
    orderId: request.orderId,
    orderNumber: request.order.orderNumber,
    userId: request.userId,
    status: request.status as ReturnRequestStatus,
    reason: request.reason,
    description: request.description,
    adminNote: request.adminNote,
    returnTrackingCode: request.returnTrackingCode,
    returnShippingProvider: request.returnShippingProvider,
    approvedAt: request.approvedAt,
    receivedAt: request.receivedAt,
    inspectedAt: request.inspectedAt,
    completedAt: request.completedAt,
    items: request.items.map(toReturnItemEntity),
    refunds: request.refunds.map(toRefundEntity),
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
  };
}

export class PrismaReturnRepository implements ReturnRepository {
  async createRequest(
    input: CreateReturnRequestInput,
  ): Promise<ReturnRequestEntity> {
    return prisma.$transaction(
      async (tx) => {
        // Serialize return requests for the same order.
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
            shipments: {
              select: {
                status: true,
                deliveredAt: true,
              },
            },
            items: {
              include: {
                returnItems: {
                  include: {
                    returnRequest: {
                      select: {
                        status: true,
                      },
                    },
                  },
                },
              },
            },
          },
        });

        if (!order) {
          throw notFound("سفارش موردنظر پیدا نشد.");
        }

        if (order.status !== "DELIVERED") {
          throw conflict("فقط سفارش‌های تحویل‌شده قابل مرجوعی هستند.");
        }

        const shipment = order.shipments.find(
          (item) => item.status === "DELIVERED" && item.deliveredAt !== null,
        );

        if (!shipment?.deliveredAt) {
          throw conflict("تاریخ تحویل سفارش برای بررسی مهلت مرجوعی ثبت نشده است.");
        }

        const deadline =
          shipment.deliveredAt.getTime() + RETURN_WINDOW_MS;

        if (Date.now() > deadline) {
          throw conflict("مهلت ۷ روزه ثبت درخواست مرجوعی به پایان رسیده است.");
        }

        const requestedIds = input.items.map((item) => item.orderItemId);
        const uniqueIds = new Set(requestedIds);

        if (uniqueIds.size !== requestedIds.length) {
          throw conflict("هر قلم سفارش فقط باید یک بار در درخواست مرجوعی ثبت شود.");
        }

        const orderItemsById = new Map(
          order.items.map((item) => [item.id, item]),
        );

        for (const requestedItem of input.items) {
          const orderItem = orderItemsById.get(requestedItem.orderItemId);

          if (!orderItem) {
            throw conflict("یکی از کالاهای انتخاب‌شده متعلق به این سفارش نیست.");
          }

          let alreadyRequested = 0;

          for (const previousReturn of orderItem.returnItems) {
            const status = previousReturn.returnRequest.status;

            if (pendingStatuses.has(status)) {
              alreadyRequested += previousReturn.requestedQuantity;
            } else if (acceptedStatuses.has(status)) {
              alreadyRequested += previousReturn.acceptedQuantity;
            }
          }

          const remainingQuantity =
            orderItem.quantity - alreadyRequested;

          if (requestedItem.quantity > remainingQuantity) {
            throw conflict(
              `تعداد قابل مرجوعی کالای «${orderItem.productName}» کافی نیست. تعداد باقی‌مانده: ${Math.max(0, remainingQuantity)}.`,
            );
          }
        }

        const created = await tx.returnRequest.create({
          data: {
            orderId: order.id,
            userId: input.userId,
            reason: input.reason,
            description: input.description ?? null,
            status: "REQUESTED",
            items: {
              create: input.items.map((item) => ({
                orderItemId: item.orderItemId,
                requestedQuantity: item.quantity,
              })),
            },
          },
          include: returnRequestInclude,
        });

        return toReturnRequestEntity(created);
      },
      {
        maxWait: 10_000,
        timeout: 15_000,
      },
    );
  }

  async findManyByUser(
    userId: string,
  ): Promise<ReturnRequestEntity[]> {
    const requests = await prisma.returnRequest.findMany({
      where: { userId },
      include: returnRequestInclude,
      orderBy: { createdAt: "desc" },
    });

    return requests.map(toReturnRequestEntity);
  }

  async findManyForAdmin(): Promise<ReturnRequestEntity[]> {
    const requests = await prisma.returnRequest.findMany({
      include: returnRequestInclude,
      orderBy: { createdAt: "desc" },
    });

    return requests.map(toReturnRequestEntity);
  }

  private async lockOrderForReturn(
    tx: Prisma.TransactionClient,
    returnRequestId: string,
  ) {
    const reference = await tx.returnRequest.findUnique({
      where: { id: returnRequestId },
      select: { orderId: true },
    });

    if (!reference) {
      throw notFound("Return request not found.");
    }

    await tx.$queryRaw`
      SELECT id
      FROM "Order"
      WHERE id = ${reference.orderId}
      FOR UPDATE
    `;

    const request = await tx.returnRequest.findUnique({
      where: { id: returnRequestId },
      include: returnRequestInclude,
    });

    if (!request) {
      throw notFound("Return request not found.");
    }

    return request;
  }

  async approveRequest(
    input: ApproveReturnRequestInput,
  ): Promise<ReturnRequestEntity> {
    return prisma.$transaction(async (tx) => {
      const request = await this.lockOrderForReturn(
        tx,
        input.returnRequestId,
      );

      if (request.status !== "REQUESTED") {
        throw conflict("Only requested returns can be approved.");
      }

      const updated = await tx.returnRequest.update({
        where: { id: request.id },
        data: {
          status: "APPROVED",
          approvedAt: new Date(),
          adminNote: input.adminNote ?? null,
          returnShippingProvider: input.returnShippingProvider ?? null,
        },
        include: returnRequestInclude,
      });

      return toReturnRequestEntity(updated);
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });
  }

  async rejectRequest(
    input: RejectReturnRequestInput,
  ): Promise<ReturnRequestEntity> {
    return prisma.$transaction(async (tx) => {
      const request = await this.lockOrderForReturn(
        tx,
        input.returnRequestId,
      );

      if (request.status !== "REQUESTED") {
        throw conflict("Only requested returns can be rejected.");
      }

      const updated = await tx.returnRequest.update({
        where: { id: request.id },
        data: {
          status: "REJECTED",
          adminNote: input.adminNote,
        },
        include: returnRequestInclude,
      });

      return toReturnRequestEntity(updated);
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });
  }

  async submitReturnShipment(
    input: SubmitReturnShipmentInput,
  ): Promise<ReturnRequestEntity> {
    return prisma.$transaction(async (tx) => {
      const request = await this.lockOrderForReturn(
        tx,
        input.returnRequestId,
      );

      if (request.userId !== input.userId) {
        throw notFound("درخواست مرجوعی موردنظر پیدا نشد.");
      }

      if (request.status !== "APPROVED") {
        throw conflict("فقط درخواست‌های تأییدشده امکان ثبت کد رهگیری دارند.");
      }

      const updated = await tx.returnRequest.update({
        where: { id: request.id },
        data: {
          status: "IN_TRANSIT",
          returnTrackingCode: input.returnTrackingCode,
        },
        include: returnRequestInclude,
      });

      return toReturnRequestEntity(updated);
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });
  }
  async receiveRequest(
    input: ReceiveReturnRequestInput,
  ): Promise<ReturnRequestEntity> {
    return prisma.$transaction(async (tx) => {
      const request = await this.lockOrderForReturn(
        tx,
        input.returnRequestId,
      );

      if (request.status !== "IN_TRANSIT") {
        throw conflict("Only returns in transit can be received.");
      }

      const updated = await tx.returnRequest.update({
        where: { id: request.id },
        data: {
          status: "RECEIVED",
          receivedAt: new Date(),
          adminNote: input.adminNote ?? request.adminNote,
        },
        include: returnRequestInclude,
      });

      return toReturnRequestEntity(updated);
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });
  }

  async startInspection(
    input: StartReturnInspectionInput,
  ): Promise<ReturnRequestEntity> {
    return prisma.$transaction(async (tx) => {
      const request = await this.lockOrderForReturn(
        tx,
        input.returnRequestId,
      );

      if (request.status !== "RECEIVED") {
        throw conflict("Only received returns can enter inspection.");
      }

      const updated = await tx.returnRequest.update({
        where: { id: request.id },
        data: {
          status: "INSPECTING",
          adminNote: input.adminNote ?? request.adminNote,
        },
        include: returnRequestInclude,
      });

      return toReturnRequestEntity(updated);
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });
  }

  async inspectRequest(
    input: InspectReturnRequestInput,
  ): Promise<ReturnRequestEntity> {
    return prisma.$transaction(async (tx) => {
      const request = await this.lockOrderForReturn(
        tx,
        input.returnRequestId,
      );

      if (request.status !== "INSPECTING") {
        throw conflict("Only returns under inspection can be inspected.");
      }

      if (input.items.length !== request.items.length) {
        throw conflict("Every returned item must be inspected.");
      }

      const inspectionsById = new Map(
        input.items.map((item) => [item.returnItemId, item]),
      );

      if (inspectionsById.size !== input.items.length) {
        throw conflict("Duplicate return item inspection.");
      }

      let refundAmount = new Prisma.Decimal(0);
      let acceptedItemCount = 0;
      let fullyAccepted = true;

      for (const item of request.items) {
        const inspection = inspectionsById.get(item.id);

        if (!inspection) {
          throw conflict("An inspection result is missing.");
        }

        if (inspection.acceptedQuantity > item.requestedQuantity) {
          throw conflict("Accepted quantity exceeds requested quantity.");
        }


        if (
          inspection.condition === "SELLABLE" &&
          inspection.acceptedQuantity > 0
        ) {
          if (!item.orderItem.variantId) {
            throw conflict(
              "A sellable returned item has no valid product variant.",
            );
          }

          const variant = await tx.productVariant.findUnique({
            where: { id: item.orderItem.variantId },
            select: { id: true },
          });

          if (!variant) {
            throw conflict(
              "The product variant for a sellable returned item no longer exists.",
            );
          }

          const inventory = await tx.inventory.upsert({
            where: { variantId: variant.id },
            update: {},
            create: {
              variantId: variant.id,
            },
          });

          await tx.inventory.update({
            where: { id: inventory.id },
            data: {
              quantity: { increment: inspection.acceptedQuantity },
            },
          });

          await tx.inventoryLog.create({
            data: {
              inventoryId: inventory.id,
              type: "INCREASE",
              quantity: inspection.acceptedQuantity,
              note: "Sellable item accepted after return inspection.",
              referenceId: request.id,
            },
          });


        }

        if (inspection.acceptedQuantity > 0) {
          refundAmount = refundAmount.plus(
            item.orderItem.unitPrice.mul(inspection.acceptedQuantity),
          );

          acceptedItemCount += inspection.acceptedQuantity;
        }

        if (inspection.acceptedQuantity !== item.requestedQuantity) {
          fullyAccepted = false;
        }

        await tx.returnItem.update({
          where: { id: item.id },
          data: {
            acceptedQuantity: inspection.acceptedQuantity,
            condition: inspection.condition,
            inspectionNote: inspection.inspectionNote ?? null,
          },
        });
      }

      if (refundAmount.greaterThan(0)) {
        const payments = await tx.payment.findMany({
          where: {
            orderId: request.orderId,
            status: "SUCCESS",
          },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            amount: true,
          },
        });

        const paymentIds = payments.map((payment) => payment.id);

        const existingRefunds = paymentIds.length
          ? await tx.refund.findMany({
              where: {
                paymentId: { in: paymentIds },
                status: {
                  in: ["PENDING", "PROCESSING", "SUCCEEDED"],
                },
              },
              select: {
                paymentId: true,
                amount: true,
              },
            })
          : [];

        const refundedByPayment = new Map<string, Prisma.Decimal>();

        for (const refund of existingRefunds) {
          const previous =
            refundedByPayment.get(refund.paymentId) ??
            new Prisma.Decimal(0);

          refundedByPayment.set(
            refund.paymentId,
            previous.plus(refund.amount),
          );
        }

        let remainingRefund = refundAmount;

        for (const payment of payments) {
          if (!remainingRefund.greaterThan(0)) {
            break;
          }

          const alreadyRefunded =
            refundedByPayment.get(payment.id) ??
            new Prisma.Decimal(0);

          const available = payment.amount.minus(alreadyRefunded);

          if (!available.greaterThan(0)) {
            continue;
          }

          const allocated = Prisma.Decimal.min(
            remainingRefund,
            available,
          );

          await tx.refund.create({
            data: {
              returnRequestId: request.id,
              paymentId: payment.id,
              amount: allocated,
              status: "PENDING",
              note: "Refund created after return inspection.",
            },
          });

          remainingRefund = remainingRefund.minus(allocated);
        }

        if (remainingRefund.greaterThan(0)) {
          throw conflict(
            "The refundable amount exceeds the remaining successful payments.",
          );
        }
      }

      const nextStatus =
        refundAmount.greaterThan(0)
          ? "REFUND_PENDING"
          : acceptedItemCount > 0
            ? fullyAccepted
              ? "ACCEPTED"
              : "PARTIALLY_ACCEPTED"
            : "REJECTED";

      const updated = await tx.returnRequest.update({
        where: { id: request.id },
        data: {
          status: nextStatus,
          inspectedAt: new Date(),
          adminNote: input.adminNote ?? request.adminNote,
        },
        include: returnRequestInclude,
      });

      return toReturnRequestEntity(updated);
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });
   }

  async recordRefundResult(
    input: RecordRefundResultInput,
  ): Promise<ReturnRequestEntity> {
    return prisma.$transaction(async (tx) => {
      const request = await this.lockOrderForReturn(
        tx,
        input.returnRequestId,
      );

      if (request.status !== "REFUND_PENDING") {
        throw conflict("This return request is not awaiting a refund.");
      }

      const refund = await tx.refund.findFirst({
        where: {
          id: input.refundId,
          returnRequestId: request.id,
        },
      });

      if (!refund) {
        throw notFound("Refund record not found.");
      }

      if (refund.status !== "PENDING" && refund.status !== "FAILED") {
        throw conflict("Only pending or failed refunds can be processed.");
      }

      await tx.refund.update({
        where: { id: refund.id },
        data: {
          status: input.status,
          providerReference: input.providerReference ?? null,
          note: input.note ?? refund.note,
          processedAt: new Date(),
        },
      });

      const refunds = await tx.refund.findMany({
        where: { returnRequestId: request.id },
        select: { status: true },
      });

      const allSucceeded =
        refunds.length > 0 &&
        refunds.every((item) => item.status === "SUCCEEDED");

      const updated = await tx.returnRequest.update({
        where: { id: request.id },
        data: allSucceeded
          ? {
              status: "REFUNDED",
              completedAt: new Date(),
            }
          : {
              status: "REFUND_PENDING",
            },
        include: returnRequestInclude,
      });

      return toReturnRequestEntity(updated);
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });
  }}
