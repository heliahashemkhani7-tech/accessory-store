import { Prisma } from "@/generated/prisma/client";
import type { CartEntity } from "../../domain/entities/cart.entity";

export const cartInclude = {
  items: {
    orderBy: { createdAt: "asc" as const },
    include: {
      variant: {
        include: {
          product: {
            select: {
              name: true,
              status: true,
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
} satisfies Prisma.CartInclude;

export type CartWithItems = Prisma.CartGetPayload<{
  include: typeof cartInclude;
}>;

export function toCartEntity(cart: CartWithItems): CartEntity {
  const now = new Date();

  const items = cart.items.map((item) => {
    const availableQuantity = item.variant.inventory
      ? item.variant.inventory.quantity -
        item.variant.inventory.reservedQuantity
      : 0;

    const originalPrice = Number(item.variant.price);

    const hasActiveDiscount =
      item.variant.discountIsActive &&
      item.variant.discountPrice !== null &&
      item.variant.discountStartsAt !== null &&
      item.variant.discountEndsAt !== null &&
      item.variant.discountStartsAt <= now &&
      item.variant.discountEndsAt >= now &&
      Number(item.variant.discountPrice) < originalPrice;

    const price = hasActiveDiscount
      ? Number(item.variant.discountPrice)
      : originalPrice;

    const compareAtPrice = hasActiveDiscount
      ? originalPrice
      : item.variant.compareAtPrice !== null
        ? Number(item.variant.compareAtPrice)
        : null;

    const isAvailable =
      item.variant.isActive &&
      item.variant.product.status === "ACTIVE" &&
      availableQuantity >= item.quantity;

    return {
      id: item.id,
      variantId: item.variantId,
      productId: item.variant.productId,
      productName: item.variant.product.name,
      variantName: item.variant.name,
      sku: item.variant.sku,
      price,
      compareAtPrice,
      hasActiveDirectDiscount: hasActiveDiscount,
      quantity: item.quantity,
      subtotal: price * item.quantity,
      availableQuantity,
      isAvailable,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  });

  return {
    id: cart.id,
    userId: cart.userId,
    items,
    totalItems: items.reduce((total, item) => total + item.quantity, 0),
    totalPrice: items.reduce((total, item) => total + item.subtotal, 0),
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt,
  };
}
