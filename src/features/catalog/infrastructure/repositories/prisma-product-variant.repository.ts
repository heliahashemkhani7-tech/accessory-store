import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";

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

    return toProductVariantEntity(variant);
  }

  async deactivate(id: string) {
    await prisma.productVariant.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
