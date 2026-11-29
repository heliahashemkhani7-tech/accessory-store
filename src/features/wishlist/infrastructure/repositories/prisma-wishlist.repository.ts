import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";

import type {
  AddWishlistProductInput,
  RemoveWishlistItemInput,
  WishlistRepository,
} from "../../domain/repositories/wishlist.repository";

import {
  WishlistItemNotFoundError,
  WishlistProductNotFoundError,
  WishlistProductUnavailableError,
} from "../../domain/errors/wishlist.errors";

import {
  wishlistInclude,
  toWishlistEntity,
} from "../../presentation/mappers/wishlist.mapper";

type TransactionClient = Prisma.TransactionClient;

async function getOrCreateWishlist(
  tx: TransactionClient,
  userId: string,
) {
  return tx.wishlist.upsert({
    where: { userId },
    update: {},
    create: {
      user: {
        connect: { id: userId },
      },
    },
  });
}

async function getWishlist(
  tx: TransactionClient,
  userId: string,
) {
  await getOrCreateWishlist(tx, userId);

  const wishlist = await tx.wishlist.findUnique({
    where: { userId },
    include: wishlistInclude,
  });

  if (!wishlist) {
    throw new Error("Wishlist could not be loaded.");
  }

  return toWishlistEntity(wishlist);
}

export class PrismaWishlistRepository implements WishlistRepository {
  async findByUserId(userId: string) {
    return prisma.$transaction((tx) => getWishlist(tx, userId));
  }

  async addProduct(input: AddWishlistProductInput) {
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: input.productId },
        select: {
          id: true,
          status: true,
        },
      });

      if (!product) {
        throw new WishlistProductNotFoundError(input.productId);
      }

      if (product.status !== "ACTIVE") {
        throw new WishlistProductUnavailableError();
      }

      const wishlist = await getOrCreateWishlist(tx, input.userId);

      await tx.wishlistItem.upsert({
        where: {
          wishlistId_productId: {
            wishlistId: wishlist.id,
            productId: input.productId,
          },
        },
        update: {},
        create: {
          wishlistId: wishlist.id,
          productId: input.productId,
        },
      });

      return getWishlist(tx, input.userId);
    });
  }

  async removeItem(input: RemoveWishlistItemInput) {
    return prisma.$transaction(async (tx) => {
      const wishlist = await getOrCreateWishlist(tx, input.userId);

      const deleted = await tx.wishlistItem.deleteMany({
        where: {
          id: input.itemId,
          wishlistId: wishlist.id,
        },
      });

      if (deleted.count === 0) {
        throw new WishlistItemNotFoundError(input.itemId);
      }

      return getWishlist(tx, input.userId);
    });
  }

  async clearWishlist(userId: string) {
    return prisma.$transaction(async (tx) => {
      const wishlist = await getOrCreateWishlist(tx, userId);

      await tx.wishlistItem.deleteMany({
        where: {
          wishlistId: wishlist.id,
        },
      });

      return getWishlist(tx, userId);
    });
  }
}