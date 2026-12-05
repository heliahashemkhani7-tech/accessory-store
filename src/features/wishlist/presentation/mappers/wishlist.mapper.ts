import { Prisma } from "@/generated/prisma/client";
import type { WishlistEntity } from "../../domain/entities/wishlist.entity";

export const wishlistInclude = {
  items: {
    orderBy: { createdAt: "desc" as const },
    include: {
      product: {
        include: {
          images: {
            orderBy: [
              { isPrimary: "desc" as const },
              { sortOrder: "asc" as const },
            ],
          },
          variants: {
            orderBy: { createdAt: "asc" as const },
            include: {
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
    },
  },
} satisfies Prisma.WishlistInclude;

export type WishlistWithItems = Prisma.WishlistGetPayload<{
  include: typeof wishlistInclude;
}>;

export function toWishlistEntity(
  wishlist: WishlistWithItems,
): WishlistEntity {
  return {
    id: wishlist.id,
    userId: wishlist.userId,
    items: wishlist.items.map((item) => ({
      id: item.id,
      createdAt: item.createdAt,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        description: item.product.description,
        status: item.product.status,
        createdAt: item.product.createdAt,
        images: item.product.images.map((image) => ({
          url: image.url,
          alt: image.alt,
          isPrimary: image.isPrimary,
          sortOrder: image.sortOrder,
        })),
        variants: item.product.variants.map((variant) => {
          const availableQuantity = variant.inventory
            ? variant.inventory.quantity -
              variant.inventory.reservedQuantity
            : 0;

          return {
            id: variant.id,
            name: variant.name,
            sku: variant.sku,
            price: Number(variant.price),
            compareAtPrice:
              variant.compareAtPrice === null
                ? null
                : Number(variant.compareAtPrice),
            discountPrice:
              variant.discountPrice === null
                ? null
                : Number(variant.discountPrice),
            discountIsActive: variant.discountIsActive,
            discountStartsAt: variant.discountStartsAt,
            discountEndsAt: variant.discountEndsAt,
            availableQuantity,
            isAvailable:
              item.product.status === "ACTIVE" &&
              variant.isActive &&
              availableQuantity > 0,
          };
        }),
      },
    })),
    totalItems: wishlist.items.length,
    createdAt: wishlist.createdAt,
    updatedAt: wishlist.updatedAt,
  };
}