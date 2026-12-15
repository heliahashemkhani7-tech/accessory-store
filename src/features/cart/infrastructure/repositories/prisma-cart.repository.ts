import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";

import type {
  AddCartItemInput,
  CartRepository,
  RemoveCartItemInput,
  UpdateCartItemInput,
} from "../../domain/repositories/cart.repository";

import {
  CartItemNotFoundError,
  CartVariantNotFoundError,
  CartVariantUnavailableError,
  InsufficientCartStockError,
  InvalidCartQuantityError,
} from "../../domain/errors/cart.errors";

import {
  cartInclude,
  toCartEntity,
} from "../../presentation/mappers/cart.mapper";

type TransactionClient = Prisma.TransactionClient;

async function getOrCreateCart(
  tx: TransactionClient,
  userId: string,
) {
  return tx.cart.upsert({
    where: { userId },
    update: {},
    create: {
      user: {
        connect: { id: userId },
      },
    },
  });
}

async function getCart(userId: string) {
  await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: {
      user: {
        connect: { id: userId },
      },
    },
  });

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: cartInclude,
  });

  if (!cart) {
    throw new Error("Cart could not be loaded.");
  }

  return toCartEntity(cart);
}

async function getAvailableVariant(
  tx: TransactionClient,
  variantId: string,
) {
  const variant = await tx.productVariant.findUnique({
    where: { id: variantId },
    include: {
      product: {
        select: { status: true },
      },
      inventory: {
        select: {
          quantity: true,
          reservedQuantity: true,
        },
      },
    },
  });

  if (!variant) {
    throw new CartVariantNotFoundError(variantId);
  }

  if (!variant.isActive || variant.product.status !== "ACTIVE") {
    throw new CartVariantUnavailableError();
  }

  return {
    variant,
    availableQuantity: variant.inventory
      ? variant.inventory.quantity - variant.inventory.reservedQuantity
      : 0,
  };
}

export class PrismaCartRepository implements CartRepository {
  async findByUserId(userId: string) {
    return getCart(userId);
  }

  async addItem(input: AddCartItemInput) {
    await prisma.$transaction(async (tx) => {
      const cart = await getOrCreateCart(tx, input.userId);

      const { availableQuantity } = await getAvailableVariant(
        tx,
        input.variantId,
      );

      const existingItem = await tx.cartItem.findUnique({
        where: {
          cartId_variantId: {
            cartId: cart.id,
            variantId: input.variantId,
          },
        },
      });

      const newQuantity = (existingItem?.quantity ?? 0) + input.quantity;

      if (newQuantity > 100) {
        throw new InvalidCartQuantityError();
      }

      if (newQuantity > availableQuantity) {
        throw new InsufficientCartStockError();
      }

      await tx.cartItem.upsert({
        where: {
          cartId_variantId: {
            cartId: cart.id,
            variantId: input.variantId,
          },
        },
        update: {
          quantity: { increment: input.quantity },
        },
        create: {
          cartId: cart.id,
          variantId: input.variantId,
          quantity: input.quantity,
        },
      });
    }, { maxWait: 10000, timeout: 15000 });

    return this.findByUserId(input.userId);
  }

  async updateItem(input: UpdateCartItemInput) {
    await prisma.$transaction(async (tx) => {
      const cart = await getOrCreateCart(tx, input.userId);

      const item = await tx.cartItem.findFirst({
        where: {
          id: input.itemId,
          cartId: cart.id,
        },
        select: {
          id: true,
          variantId: true,
        },
      });

      if (!item) {
        throw new CartItemNotFoundError(input.itemId);
      }

      const { availableQuantity } = await getAvailableVariant(
        tx,
        item.variantId,
      );

      if (input.quantity > 100) {
        throw new InvalidCartQuantityError();
      }

      if (input.quantity > availableQuantity) {
        throw new InsufficientCartStockError();
      }

      await tx.cartItem.update({
        where: { id: item.id },
        data: { quantity: input.quantity },
      });
    }, { maxWait: 10000, timeout: 15000 });

    return this.findByUserId(input.userId);
  }

  async removeItem(input: RemoveCartItemInput) {
    await prisma.$transaction(async (tx) => {
      const cart = await getOrCreateCart(tx, input.userId);

      const deleted = await tx.cartItem.deleteMany({
        where: {
          id: input.itemId,
          cartId: cart.id,
        },
      });

      if (deleted.count === 0) {
        throw new CartItemNotFoundError(input.itemId);
      }
    });

    return this.findByUserId(input.userId);
  }

  async clearCart(userId: string) {
    await prisma.$transaction(async (tx) => {
      const cart = await getOrCreateCart(tx, userId);

      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
    });

    return this.findByUserId(userId);
  }
}
