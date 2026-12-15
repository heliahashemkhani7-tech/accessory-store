import { createHash } from "node:crypto";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/shared/database/prisma";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

import type { MergeGuestCommerceInput } from "../../presentation/schemas/merge-guest-commerce.schema";

type TransactionClient = Prisma.TransactionClient;

function createConflictError(message: string) {
  return new AppError({
    code: ERROR_CODES.CONFLICT,
    message,
    statusCode: 409,
  });
}

function normalizePayload(input: MergeGuestCommerceInput) {
  const cartQuantities = new Map<string, number>();

  for (const item of input.cart) {
    const quantity =
      (cartQuantities.get(item.variantId) ?? 0) + item.quantity;

    if (quantity > 100) {
      throw createConflictError(
        "تعداد تجمیعی یک تنوع محصول نمی‌تواند بیشتر از ۱۰۰ باشد.",
      );
    }

    cartQuantities.set(item.variantId, quantity);
  }

  const cart = [...cartQuantities.entries()]
    .map(([variantId, quantity]) => ({ variantId, quantity }))
    .sort((a, b) => a.variantId.localeCompare(b.variantId));

  const wishlist = [
    ...new Set(input.wishlist.map((item) => item.productId)),
  ].sort((a, b) => a.localeCompare(b));

  const payloadHash = createHash("sha256")
    .update(JSON.stringify({ cart, wishlist }))
    .digest("hex");

  return { cart, wishlist, payloadHash };
}

async function mergeInsideTransaction(
  tx: TransactionClient,
  userId: string,
  operationId: string,
  payload: ReturnType<typeof normalizePayload>,
) {
  const previousMerge = await tx.guestCommerceMerge.findUnique({
    where: { operationId },
  });

  if (previousMerge) {
    if (
      previousMerge.userId !== userId ||
      previousMerge.payloadHash !== payload.payloadHash
    ) {
      throw createConflictError(
        "این شناسه عملیات قبلاً با اطلاعات متفاوتی ثبت شده است.",
      );
    }

    return { merged: true, alreadyMerged: true };
  }

  const cart = await tx.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    select: { id: true },
  });

  const variantIds = payload.cart.map((item) => item.variantId);

  const variants = variantIds.length
    ? await tx.productVariant.findMany({
        where: { id: { in: variantIds } },
        select: {
          id: true,
          isActive: true,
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
      })
    : [];

  const variantsById = new Map(
    variants.map((variant) => [variant.id, variant]),
  );

  if (variants.length !== variantIds.length) {
    throw createConflictError(
      "بعضی از محصولات سبد مهمان دیگر وجود ندارند.",
    );
  }

  for (const item of payload.cart) {
    const variant = variantsById.get(item.variantId);

    if (
      !variant ||
      !variant.isActive ||
      variant.product.status !== "ACTIVE"
    ) {
      throw createConflictError(
        "یکی از تنوع‌های سبد خرید غیرفعال یا ناموجود است.",
      );
    }

    const availableQuantity = variant.inventory
      ? variant.inventory.quantity - variant.inventory.reservedQuantity
      : 0;

    const currentItem = await tx.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: item.variantId,
        },
      },
      select: { quantity: true },
    });

    const mergedQuantity = (currentItem?.quantity ?? 0) + item.quantity;

    if (mergedQuantity > 100) {
      throw createConflictError(
        "تعداد نهایی هر تنوع محصول در سبد خرید نمی‌تواند بیشتر از ۱۰۰ باشد.",
      );
    }

    if (mergedQuantity > availableQuantity) {
      throw createConflictError(
        "موجودی کافی برای ترکیب سبد مهمان با سبد حساب شما وجود ندارد.",
      );
    }
  }

  const products = payload.wishlist.length
    ? await tx.product.findMany({
        where: {
          id: { in: payload.wishlist },
          status: "ACTIVE",
        },
        select: { id: true },
      })
    : [];

  if (products.length !== payload.wishlist.length) {
    throw createConflictError(
      "بعضی از محصولات فهرست علاقه‌مندی مهمان دیگر فعال یا موجود نیستند.",
    );
  }

  const wishlist = await tx.wishlist.upsert({
    where: { userId },
    update: {},
    create: { userId },
    select: { id: true },
  });

  for (const item of payload.cart) {
    await tx.cartItem.upsert({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: item.variantId,
        },
      },
      update: {
        quantity: { increment: item.quantity },
      },
      create: {
        cartId: cart.id,
        variantId: item.variantId,
        quantity: item.quantity,
      },
    });
  }

  for (const productId of payload.wishlist) {
    await tx.wishlistItem.upsert({
      where: {
        wishlistId_productId: {
          wishlistId: wishlist.id,
          productId,
        },
      },
      update: {},
      create: {
        wishlistId: wishlist.id,
        productId,
      },
    });
  }

  await tx.guestCommerceMerge.create({
    data: {
      operationId,
      payloadHash: payload.payloadHash,
      userId,
    },
  });

  return { merged: true, alreadyMerged: false };
}

export class PrismaGuestCommerceRepository {
  async merge(userId: string, input: MergeGuestCommerceInput) {
    const payload = normalizePayload(input);
    const maxRetries = 2;

    for (let attempt = 0; ; attempt++) {
      try {
        return await prisma.$transaction(
          (tx) =>
            mergeInsideTransaction(
              tx,
              userId,
              input.operationId,
              payload,
            ),
          {
            isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
            maxWait: 10000,
            timeout: 15000,
          },
        );
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2034" &&
          attempt < maxRetries
        ) {
          continue;
        }

        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          const previousMerge = await prisma.guestCommerceMerge.findUnique({
            where: { operationId: input.operationId },
          });

          if (
            previousMerge?.userId === userId &&
            previousMerge.payloadHash === payload.payloadHash
          ) {
            return { merged: true, alreadyMerged: true };
          }
        }

        throw error;
      }
    }
  }
}