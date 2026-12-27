import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";

import type {
  AdjustInventoryInput,
  InventoryChangeInput,
  InventoryFilters,
  InventoryRepository,
  UpdateLowStockThresholdInput,
} from "../../domain/repositories/inventory.repository";

import {
  InventoryNotFoundError,
  InsufficientReservedStockError,
  InsufficientStockError,
  InvalidInventoryAdjustmentError,
  InventoryVariantNotFoundError,
} from "../../domain/errors/inventory.errors";

import {
  toInventoryEntity,
  toInventoryListItemEntity,
} from "../../presentation/mappers/inventory.mapper";

const inventoryInclude = {
  logs: {
    orderBy: { createdAt: "desc" as const },
    take: 20,
  },
};
const variantListInclude = {
  inventory: {
    select: {
      quantity: true,
      reservedQuantity: true,
      lowStockThreshold: true,
    },
  },
  product: {
    select: {
      name: true,
    },
  },
};
type TransactionClient = Prisma.TransactionClient;

async function ensureInventory(
  tx: TransactionClient,
  variantId: string,
) {
  const variant = await tx.productVariant.findUnique({
    where: { id: variantId },
    select: { id: true },
  });

  if (!variant) {
    throw new InventoryVariantNotFoundError(variantId);
  }

  return tx.inventory.upsert({
    where: { variantId },
    update: {},
    create: {
      variant: { connect: { id: variantId } },
    },
  });
}

async function getInventory(variantId: string) {
  const inventory = await prisma.inventory.findUnique({
    where: { variantId },
    include: inventoryInclude,
  });

  if (!inventory) {
    throw new InventoryNotFoundError(variantId);
  }

  return toInventoryEntity(inventory);
}


async function notifyWishlistUsersWhenRestocked(
  variantId: string,
  inventoryLogId: string,
) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    select: {
      product: {
        select: {
          id: true,
          name: true,
          wishlistItems: {
            select: {
              wishlist: {
                select: { userId: true },
              },
            },
          },
        },
      },
    },
  });

  if (!variant) return;

  const product = variant.product;
  const userIds: string[] = [
    ...new Set(product.wishlistItems.map((item) => item.wishlist.userId)),
  ];

  if (userIds.length === 0) return;

  const preferences = await prisma.notificationPreference.findMany({
    where: { userId: { in: userIds } },
    select: { userId: true, stockUpdates: true },
  });

  const preferenceMap = new Map<string, boolean>(
    preferences.map((preference) => [
      preference.userId,
      preference.stockUpdates,
    ]),
  );

  const notifications = userIds
    .filter((userId) => preferenceMap.get(userId) ?? true)
    .map((userId) => ({
      userId,
      type: "STOCK" as const,
      title: "محصول دوباره موجود شد",
      message: `محصول «${product.name}» دوباره موجود شده است.`,
      data: {
        productId: product.id,
        variantId,
        inventoryLogId,
      },
      dedupeKey: `stock-restock:${inventoryLogId}:${userId}`,
    }));

  if (notifications.length === 0) return;

  await prisma.notification.createMany({
    data: notifications,
    skipDuplicates: true,
  });
}
export class PrismaInventoryRepository implements InventoryRepository {
  async findByVariantId(variantId: string) {
    const inventory = await prisma.inventory.findUnique({
      where: { variantId },
      include: inventoryInclude,
    });

    return inventory ? toInventoryEntity(inventory) : null;
  }

  async findMany(filters: InventoryFilters) {
    const {
      search,
      lowStockOnly = false,
      page = 1,
      limit = 10,
    } = filters;

    const where: Prisma.ProductVariantWhereInput = {
      ...(search && {
        OR: [
          { sku: { contains: search, mode: "insensitive" } },
          { name: { contains: search, mode: "insensitive" } },
          {
            product: {
              is: {
                name: { contains: search, mode: "insensitive" },
              },
            },
          },
        ],
      }),
    };

    if (lowStockOnly) {
      const candidates = await prisma.productVariant.findMany({
        where,
        include: variantListInclude,
        orderBy: { createdAt: "desc" },
      });

      const lowStockItems = candidates
        .map(toInventoryListItemEntity)
        .filter((item) => item.isLowStock);

      return {
        items: lowStockItems.slice((page - 1) * limit, page * limit),
        total: lowStockItems.length,
      };
    }

    const [variants, total] = await prisma.$transaction([
      prisma.productVariant.findMany({
        where,
        include: variantListInclude,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.productVariant.count({ where }),
    ]);

    return {
      items: variants.map(toInventoryListItemEntity),
      total,
    };
  }
  async increaseStock(input: InventoryChangeInput) {
    const result = await prisma.$transaction(async (tx) => {
      const inventory = await ensureInventory(tx, input.variantId);
      const previousAvailable = inventory.quantity - inventory.reservedQuantity;

      await tx.inventory.update({
        where: { id: inventory.id },
        data: {
          quantity: { increment: input.quantity },
        },
      });

      const log = await tx.inventoryLog.create({
        data: {
          inventory: { connect: { variantId: input.variantId } },
          type: "INCREASE",
          quantity: input.quantity,
          note: input.note,
          referenceId: input.referenceId,
        },
        select: { id: true },
      });

      const nextAvailable = inventory.quantity + input.quantity - inventory.reservedQuantity;

      return {
        shouldNotify: previousAvailable <= 0 && nextAvailable > 0,
        logId: log.id,
      };
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });

    if (result.shouldNotify) {
      await notifyWishlistUsersWhenRestocked(input.variantId, result.logId);
    }

    return getInventory(input.variantId);
  }

  async decreaseStock(input: InventoryChangeInput) {
    await prisma.$transaction(async (tx) => {
      await ensureInventory(tx, input.variantId);

      const affected = await tx.$executeRaw`
        UPDATE "Inventory"
        SET quantity = quantity - ${input.quantity}
        WHERE "variantId" = ${input.variantId}
          AND quantity - "reservedQuantity" >= ${input.quantity}
      `;

      if (affected !== 1) {
        throw new InsufficientStockError();
      }

      await tx.inventoryLog.create({
        data: {
          inventory: { connect: { variantId: input.variantId } },
          type: "DECREASE",
          quantity: input.quantity,
          note: input.note,
          referenceId: input.referenceId,
        },
      });

      return;
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });

    return getInventory(input.variantId);
  }

  async adjustStock(input: AdjustInventoryInput) {
    const result = await prisma.$transaction(async (tx) => {
      await ensureInventory(tx, input.variantId);

      const previous = await tx.inventory.findUniqueOrThrow({
        where: { variantId: input.variantId },
        select: {
          quantity: true,
          reservedQuantity: true,
        },
      });

      if (input.newQuantity < previous.reservedQuantity) {
        throw new InvalidInventoryAdjustmentError();
      }

      const difference = input.newQuantity - previous.quantity;

      if (difference === 0) {
        return { shouldNotify: false, logId: null as string | null };
      }

      const updated = await tx.inventory.updateMany({
        where: {
          variantId: input.variantId,
          reservedQuantity: { lte: input.newQuantity },
          quantity: previous.quantity,
        },
        data: {
          quantity: input.newQuantity,
        },
      });

      if (updated.count !== 1) {
        throw new InvalidInventoryAdjustmentError();
      }

      const log = await tx.inventoryLog.create({
        data: {
          inventory: { connect: { variantId: input.variantId } },
          type: "ADJUSTMENT",
          quantity: difference,
          note: input.note,
          referenceId: input.referenceId,
        },
        select: { id: true },
      });

      const previousAvailable = previous.quantity - previous.reservedQuantity;
      const nextAvailable = input.newQuantity - previous.reservedQuantity;

      return {
        shouldNotify: previousAvailable <= 0 && nextAvailable > 0,
        logId: log.id,
      };
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });

    if (result.shouldNotify && result.logId) {
      await notifyWishlistUsersWhenRestocked(input.variantId, result.logId);
    }

    return getInventory(input.variantId);
  }

  async reserveStock(input: InventoryChangeInput) {
    await prisma.$transaction(async (tx) => {
      await ensureInventory(tx, input.variantId);

      const affected = await tx.$executeRaw`
        UPDATE "Inventory"
        SET "reservedQuantity" = "reservedQuantity" + ${input.quantity}
        WHERE "variantId" = ${input.variantId}
          AND quantity - "reservedQuantity" >= ${input.quantity}
      `;

      if (affected !== 1) {
        throw new InsufficientStockError();
      }

      await tx.inventoryLog.create({
        data: {
          inventory: { connect: { variantId: input.variantId } },
          type: "RESERVATION",
          quantity: input.quantity,
          note: input.note,
          referenceId: input.referenceId,
        },
      });

      return;
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });

    return getInventory(input.variantId);
  }

  async releaseStock(input: InventoryChangeInput) {
    await prisma.$transaction(async (tx) => {
      await ensureInventory(tx, input.variantId);

      const affected = await tx.$executeRaw`
        UPDATE "Inventory"
        SET "reservedQuantity" = "reservedQuantity" - ${input.quantity}
        WHERE "variantId" = ${input.variantId}
          AND "reservedQuantity" >= ${input.quantity}
      `;

      if (affected !== 1) {
        throw new InsufficientReservedStockError();
      }

      await tx.inventoryLog.create({
        data: {
          inventory: { connect: { variantId: input.variantId } },
          type: "RELEASE",
          quantity: input.quantity,
          note: input.note,
          referenceId: input.referenceId,
        },
      });

      return;
    }, {
      maxWait: 10_000,
      timeout: 15_000,
    });

    return getInventory(input.variantId);
  }

  async updateLowStockThreshold(input: UpdateLowStockThresholdInput) {
    const inventory = await prisma.inventory.update({
      where: { variantId: input.variantId },
      data: { lowStockThreshold: input.threshold },
      include: inventoryInclude,
    });

    return toInventoryEntity(inventory);
  }
}