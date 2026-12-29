import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/shared/database/prisma";

import type {
  SaveCartInput,
  SavedCartRepository,
} from "../../domain/repositories/saved-cart.repository";

import type { SavedCartEntity } from "../../domain/entities/saved-cart.entity";
import type { CartEntity } from "../../domain/entities/cart.entity";

import {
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

export class PrismaSavedCartRepository implements SavedCartRepository {
  async save(input: SaveCartInput): Promise<SavedCartEntity> {
    const savedCart = await prisma.savedCart.create({
      data: {
        userId: input.userId,
        items: input.items as unknown as Prisma.InputJsonValue,
      },
    });

    return { ...savedCart, items: input.items };
  }

  async findByUserId(userId: string): Promise<SavedCartEntity[]> {
    const savedCarts = await prisma.savedCart.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return savedCarts.map((savedCart) => ({
      ...savedCart,
      items: savedCart.items as unknown as SavedCartEntity["items"],
    }));
  }

  async delete(userId: string, savedCartId: string): Promise<void> {
    const result = await prisma.savedCart.deleteMany({
      where: { id: savedCartId, userId },
    });

    if (result.count === 0) {
      throw new Error("سبد ذخیره‌شده پیدا نشد.");
    }
  }

  async restore(
    userId: string,
    savedCartId: string,
  ): Promise<CartEntity> {
    await prisma.$transaction(async (tx: TransactionClient) => {
      const savedCart = await tx.savedCart.findFirst({
        where: { id: savedCartId, userId },
      });

      if (!savedCart) {
        throw new Error("سبد ذخیره‌شده پیدا نشد.");
      }

      const items = savedCart.items as unknown as SavedCartEntity["items"];

      if (!Array.isArray(items) || items.length === 0) {
        throw new Error("سبد ذخیره‌شده خالی است.");
      }

      const cart = await tx.cart.upsert({
        where: { userId },
        update: {},
        create: { userId },
      });

      const currentItems = await tx.cartItem.findMany({
        where: { cartId: cart.id },
        select: { variantId: true, quantity: true },
      });

      const quantities = new Map(
        currentItems.map((item) => [item.variantId, item.quantity]),
      );

      for (const item of items) {
        if (
          !item.variantId ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
        ) {
          throw new InvalidCartQuantityError();
        }

        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: {
            product: { select: { status: true } },
            inventory: {
              select: {
                quantity: true,
                reservedQuantity: true,
              },
            },
          },
        });

        if (!variant) {
          throw new CartVariantNotFoundError(item.variantId);
        }

        if (!variant.isActive || variant.product.status !== "ACTIVE") {
          throw new CartVariantUnavailableError();
        }

        const available = variant.inventory
          ? variant.inventory.quantity - variant.inventory.reservedQuantity
          : 0;

        const newQuantity =
          (quantities.get(item.variantId) ?? 0) + item.quantity;

        if (newQuantity > 100) {
          throw new InvalidCartQuantityError();
        }

        if (newQuantity > available) {
          throw new InsufficientCartStockError();
        }

        quantities.set(item.variantId, newQuantity);
      }

      for (const [variantId, quantity] of quantities) {
        await tx.cartItem.upsert({
          where: {
            cartId_variantId: {
              cartId: cart.id,
              variantId,
            },
          },
          update: { quantity },
          create: {
            cartId: cart.id,
            variantId,
            quantity,
          },
        });
      }

      await tx.savedCart.delete({
        where: { id: savedCartId },
      });
    }, { maxWait: 10000, timeout: 15000 });

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: cartInclude,
    });

    if (!cart) {
      throw new Error("Cart could not be loaded.");
    }

    return toCartEntity(cart);
  }
}
