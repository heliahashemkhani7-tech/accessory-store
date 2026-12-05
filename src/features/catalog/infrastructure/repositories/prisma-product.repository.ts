import { prisma } from "@/shared/database/prisma";
import type { Prisma } from "@/generated/prisma/client";

import type {
  CreateProductInput,
  ProductFilters,
  ProductRepository,
  UpdateProductInput,
} from "../../domain/repositories/product.repository";

import { toProductEntity } from "../../presentation/mappers/product.mapper";

export class PrismaProductRepository implements ProductRepository {
  async create(data: CreateProductInput) {
    const product = await prisma.product.create({
      data,
    });

    return toProductEntity(product);
  }

  async findById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    return product ? toProductEntity(product) : null;
  }

  async findBySlug(slug: string) {
    const product = await prisma.product.findUnique({
      where: { slug },
    });

    return product ? toProductEntity(product) : null;
  }

  async findMany(filters: ProductFilters) {
    const {
      search,
      categoryId,
      brandId,
      status,
      minPrice,
      maxPrice,
      attributeValueIds = [],
      inStock,
      sortBy = "newest",
      page = 1,
      limit = 10,
    } = filters;

    const now = new Date();

    const priceRange: Prisma.DecimalFilter<"ProductVariant"> = {
      ...(minPrice !== undefined && { gte: minPrice }),
      ...(maxPrice !== undefined && { lte: maxPrice }),
    };

    const hasPriceFilter =
      minPrice !== undefined || maxPrice !== undefined;

    const activeDiscount: Prisma.ProductVariantWhereInput = {
      discountIsActive: true,
      discountPrice: { not: null },
      discountStartsAt: { lte: now },
      discountEndsAt: { gte: now },
    };

    const variantConditions: Prisma.ProductVariantWhereInput[] = [];

    // فیلتر قیمت بر اساس قیمت نهایی و تخفیف معتبر
    if (hasPriceFilter) {
      variantConditions.push({
        OR: [
          {
            ...activeDiscount,
            discountPrice: {
              not: null,
              ...priceRange,
            },
          },
          {
            AND: [
              { price: priceRange },
              {
                OR: [
                  { discountIsActive: false },
                  { discountPrice: null },
                  { discountStartsAt: null },
                  { discountStartsAt: { gt: now } },
                  { discountEndsAt: null },
                  { discountEndsAt: { lt: now } },
                ],
              },
            ],
          },
        ],
      });
    }

    // گروه‌بندی مقادیر انتخاب‌شده بر اساس ویژگی
    // مقادیر یک ویژگی حالت OR و ویژگی‌های متفاوت حالت AND دارند.
    if (attributeValueIds.length > 0) {
      const selectedValues = await prisma.attributeValue.findMany({
        where: {
          id: { in: attributeValueIds },
        },
        select: {
          id: true,
          attributeId: true,
        },
      });

      if (selectedValues.length !== attributeValueIds.length) {
        return { items: [], total: 0 };
      }

      const groupedValues = new Map<string, string[]>();

      for (const value of selectedValues) {
        const current = groupedValues.get(value.attributeId) ?? [];
        current.push(value.id);
        groupedValues.set(value.attributeId, current);
      }

      for (const ids of groupedValues.values()) {
        variantConditions.push({
          attributes: {
            some: {
              attributeValueId: { in: ids },
            },
          },
        });
      }
    }

    // محاسبه موجودی واقعی با کسر موجودی رزروشده
    if (inStock !== undefined) {
      const inventories = await prisma.inventory.findMany({
        select: {
          variantId: true,
          quantity: true,
          reservedQuantity: true,
        },
      });

      const availableVariantIds = inventories
        .filter(
          (inventory) =>
            inventory.quantity - inventory.reservedQuantity > 0,
        )
        .map((inventory) => inventory.variantId);

      variantConditions.push({
        id: inStock
          ? { in: availableVariantIds }
          : { notIn: availableVariantIds },
      });
    }

    const variantWhere: Prisma.ProductVariantWhereInput = {
      isActive: true,
      ...(variantConditions.length > 0 && {
        AND: variantConditions,
      }),
    };

    const where: Prisma.ProductWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
        ],
      }),
      ...(categoryId && { categoryId }),
      ...(brandId && { brandId }),
      ...(status && { status }),
      ...((hasPriceFilter ||
        attributeValueIds.length > 0 ||
        inStock !== undefined) && {
        variants: {
          some: variantWhere,
        },
      }),
    };

    const total = await prisma.product.count({ where });

    // مرتب‌سازی جدیدترین محصولات مستقیماً در دیتابیس انجام می‌شود.
    if (sortBy === "newest") {
      const products = await prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      });

      return {
        items: products.map(toProductEntity),
        total,
      };
    }

    // برای مرتب‌سازی قیمت، قیمت مؤثر واریانت‌های منطبق محاسبه می‌شود.
    const products = await prisma.product.findMany({
      where,
      include: {
        variants: {
          where: variantWhere,
          select: {
            price: true,
            discountPrice: true,
            discountIsActive: true,
            discountStartsAt: true,
            discountEndsAt: true,
          },
        },
      },
    });

    const sortedProducts = products
      .map((product) => {
        const effectivePrices = product.variants.map((variant) => {
          const hasValidDiscount =
            variant.discountIsActive &&
            variant.discountPrice !== null &&
            variant.discountStartsAt !== null &&
            variant.discountEndsAt !== null &&
            variant.discountStartsAt <= now &&
            variant.discountEndsAt >= now;

          return hasValidDiscount
            ? Number(variant.discountPrice)
            : Number(variant.price);
        });

        return {
          product,
          effectivePrice: Math.min(...effectivePrices),
        };
      })
      .sort((a, b) =>
        sortBy === "price_asc"
          ? a.effectivePrice - b.effectivePrice
          : b.effectivePrice - a.effectivePrice,
      );

    const paginatedProducts = sortedProducts.slice(
      (page - 1) * limit,
      page * limit,
    );

    return {
      items: paginatedProducts.map(({ product }) =>
        toProductEntity(product),
      ),
      total,
    };
  }

  async update(id: string, data: UpdateProductInput) {
    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return toProductEntity(product);
  }

  async delete(id: string) {
    await prisma.product.delete({
      where: { id },
    });
  }

  async categoryExists(id: string) {
    const category = await prisma.category.findUnique({
      where: { id },
      select: { id: true },
    });

    return Boolean(category);
  }

  async categoryIsAvailable(id: string) {
    const category = await prisma.category.findUnique({
      where: { id },
      select: {
        isActive: true,
        parent: {
          select: {
            isActive: true,
            parent: {
              select: {
                isActive: true,
              },
            },
          },
        },
      },
    });

    if (!category || !category.isActive) {
      return false;
    }

    if (category.parent && !category.parent.isActive) {
      return false;
    }

    if (category.parent?.parent && !category.parent.parent.isActive) {
      return false;
    }

    return true;
  }

  async brandExists(id: string) {
    const brand = await prisma.brand.findUnique({
      where: { id },
      select: { id: true },
    });

    return Boolean(brand);
  }

  async brandIsAvailableForCategory(brandId: string, categoryId: string) {
    const brand = await prisma.brand.findUnique({
      where: { id: brandId },
      select: {
        isActive: true,
        categories: {
          select: {
            categoryId: true,
          },
        },
      },
    });

    if (!brand || !brand.isActive) {
      return false;
    }

    if (brand.categories.length === 0) {
      return true;
    }

    return brand.categories.some(
      (item) => item.categoryId === categoryId,
    );
  }

  async slugExists(slug: string, excludeId?: string) {
    const product = await prisma.product.findFirst({
      where: {
        slug,
        ...(excludeId && {
          NOT: { id: excludeId },
        }),
      },
      select: { id: true },
    });

    return Boolean(product);
  }

  async hasOrderHistory(id: string) {
    const count = await prisma.orderItem.count({
      where: { productId: id },
    });

    return count > 0;
  }
}