import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";
import { resolveVariantPricing } from "@/shared/utils/variant-pricing";

import type {
  CreateVariantInput,
  ProductVariantRepository,
  UpdateVariantInput,
} from "../../domain/repositories/product-variant.repository";

import { toProductVariantEntity } from "../../presentation/mappers/product-variant.mapper";

const includeAttributes = {
  attributes: {
    include: {
      attributeValue: {
        include: {
          attribute: true,
        },
      },
    },
  },
} satisfies Prisma.ProductVariantInclude;


async function notifyUsersAboutPriceDrop(
  variantId: string,
  oldPrice: number,
  newPrice: number,
  eventId: string,
) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    select: {
      id: true,
      product: {
        select: {
          id: true,
          name: true,
          wishlistItems: {
            select: {
              wishlist: { select: { userId: true } },
            },
          },
        },
      },
      cartItems: {
        select: {
          cart: { select: { userId: true } },
        },
      },
    },
  });

  if (!variant) return;

  const userIds: string[] = [
    ...new Set([
      ...variant.cartItems.map((item) => item.cart.userId),
      ...variant.product.wishlistItems.map((item) => item.wishlist.userId),
    ]),
  ];

  if (userIds.length === 0) return;

  const preferences = await prisma.notificationPreference.findMany({
    where: { userId: { in: userIds }, promotions: true },
    select: { userId: true },
  });

  const enabledUserIds = preferences.map((item) => item.userId);
  if (enabledUserIds.length === 0) return;

  const savings = oldPrice - newPrice;
  const discountPercent = Math.round((savings / oldPrice) * 100);

  await prisma.notification.createMany({
    data: enabledUserIds.map((userId) => ({
      userId,
      type: "DISCOUNT" as const,
      title: "کاهش قیمت محصول",
      message: `قیمت محصول «${variant.product.name}» کاهش یافت.`,
      data: {
        productId: variant.product.id,
        variantId,
        oldPrice,
        newPrice,
        savings,
        discountPercent,
      },
      dedupeKey: `price-drop:${variantId}:${eventId}:${userId}`,
    })),
    skipDuplicates: true,
  });
}
export class PrismaProductVariantRepository implements ProductVariantRepository {
  async productExists(productId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    return Boolean(product);
  }

  async skuExists(sku: string, excludeId?: string) {
    const variant = await prisma.productVariant.findFirst({
      where: {
        sku,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });

    return Boolean(variant);
  }

  async attributeValuesAreValid(productId: string, ids: string[]) {
    if (ids.length === 0) return true;
    if (new Set(ids).size !== ids.length) return false;

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { categoryId: true },
    });

    if (!product) return false;

    const values = await prisma.attributeValue.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        attributeId: true,
        attribute: {
          select: {
            categories: {
              where: { categoryId: product.categoryId },
              select: { categoryId: true },
            },
          },
        },
      },
    });

    if (values.length !== ids.length) return false;

    const hasOneValuePerAttribute =
      new Set(values.map((value) => value.attributeId)).size === values.length;

    const allAttributesBelongToCategory = values.every(
      (value) => value.attribute.categories.length > 0,
    );

    return hasOneValuePerAttribute && allAttributesBelongToCategory;
  }

  async findById(id: string) {
    const variant = await prisma.productVariant.findUnique({
      where: { id },
      include: includeAttributes,
    });

    return variant ? toProductVariantEntity(variant) : null;
  }

  async findByProductId(productId: string) {
    const variants = await prisma.productVariant.findMany({
      where: { productId },
      include: includeAttributes,
      orderBy: { createdAt: "desc" },
    });

    return variants.map(toProductVariantEntity);
  }

  async create(data: CreateVariantInput) {
    const {
      attributeValueIds,
      price,
      compareAtPrice,
      discountPrice,
      ...variantData
    } = data;

    const variant = await prisma.productVariant.create({
      data: {
        ...variantData,
        price: new Prisma.Decimal(price),
        compareAtPrice:
          compareAtPrice == null ? null : new Prisma.Decimal(compareAtPrice),
        discountPrice:
          discountPrice == null ? null : new Prisma.Decimal(discountPrice),
        attributes: {
          create: attributeValueIds.map((attributeValueId) => ({
            attributeValue: { connect: { id: attributeValueId } },
          })),
        },
      },
      include: includeAttributes,
    });

    return toProductVariantEntity(variant);
  }

  async update(id: string, data: UpdateVariantInput) {
    const {
      attributeValueIds,
      price,
      compareAtPrice,
      discountPrice,
      ...variantData
    } = data;

    const previousVariant = await prisma.productVariant.findUnique({
      where: { id },
      select: {
        price: true,
        compareAtPrice: true,
        discountPrice: true,
        discountIsActive: true,
        discountStartsAt: true,
        discountEndsAt: true,
      },
    });

    const variant = await prisma.$transaction(async (tx) => {
      if (attributeValueIds !== undefined) {
        await tx.productVariantAttribute.deleteMany({
          where: { variantId: id },
        });
      }

      return tx.productVariant.update({
        where: { id },
        data: {
          ...variantData,
          ...(price !== undefined && {
            price: new Prisma.Decimal(price),
          }),
          ...(compareAtPrice !== undefined && {
            compareAtPrice:
              compareAtPrice === null
                ? null
                : new Prisma.Decimal(compareAtPrice),
          }),
          ...(discountPrice !== undefined && {
            discountPrice:
              discountPrice === null ? null : new Prisma.Decimal(discountPrice),
          }),
          ...(attributeValueIds !== undefined && {
            attributes: {
              create: attributeValueIds.map((attributeValueId) => ({
                attributeValue: { connect: { id: attributeValueId } },
              })),
            },
          }),
        },
        include: includeAttributes,
      });
    });

    if (previousVariant) {
      const now = new Date();

      const oldEffectivePrice = resolveVariantPricing({
        price: Number(previousVariant.price),
        compareAtPrice:
          previousVariant.compareAtPrice === null
            ? null
            : Number(previousVariant.compareAtPrice),
        discountPrice:
          previousVariant.discountPrice === null
            ? null
            : Number(previousVariant.discountPrice),
        discountIsActive: previousVariant.discountIsActive,
        discountStartsAt: previousVariant.discountStartsAt,
        discountEndsAt: previousVariant.discountEndsAt,
      }, now).price;

      const newEffectivePrice = resolveVariantPricing({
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
      }, now).price;

      if (newEffectivePrice < oldEffectivePrice) {
        await notifyUsersAboutPriceDrop(
          id,
          oldEffectivePrice,
          newEffectivePrice,
          variant.updatedAt.toISOString(),
        );
      }
    }

    return toProductVariantEntity(variant);
  }
  async deactivate(id: string) {
    await prisma.productVariant.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
