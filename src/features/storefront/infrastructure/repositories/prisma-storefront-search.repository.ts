import { prisma } from "@/shared/database/prisma";
import { resolveVariantPricing } from "@/shared/utils/variant-pricing";

export class PrismaStorefrontSearchRepository {
  async findSuggestions(query: string) {
    const products = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        category: {
          is: { isActive: true },
        },
        variants: {
          some: { isActive: true },
        },
        AND: [
          {
            OR: [
              { brandId: null },
              {
                brand: {
                  is: { isActive: true },
                },
              },
            ],
          },
          {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { slug: { contains: query, mode: "insensitive" } },
            ],
          },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 7,
      select: {
        id: true,
        name: true,
        slug: true,
        category: {
          select: { name: true },
        },
        images: {
          orderBy: [
            { isPrimary: "desc" },
            { sortOrder: "asc" },
            { createdAt: "asc" },
          ],
          take: 1,
          select: {
            url: true,
            thumbnailUrl: true,
            alt: true,
          },
        },
        variants: {
          where: { isActive: true },
          select: {
            price: true,
            compareAtPrice: true,
            discountPrice: true,
            discountIsActive: true,
            discountStartsAt: true,
            discountEndsAt: true,
            inventory: {
              select: {
                quantity: true,
                reservedQuantity: true,
              },
            },
          },
        },
      },
    });

    const now = new Date();

    return products.map((product) => {
      const variants = product.variants.map((variant) => {
        const pricing = resolveVariantPricing(
          {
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
          },
          now,
        );

        const availableQuantity = variant.inventory
          ? Math.max(
              0,
              variant.inventory.quantity -
                variant.inventory.reservedQuantity,
            )
          : 0;

        return {
          price: pricing.price,
          availableQuantity,
        };
      });

      const availableVariants = variants.filter(
        (variant) => variant.availableQuantity > 0,
      );

      const displayVariants =
        availableVariants.length > 0 ? availableVariants : variants;

      const lowestPrice = displayVariants.reduce(
        (lowest, variant) => Math.min(lowest, variant.price),
        Number.POSITIVE_INFINITY,
      );

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        categoryName: product.category.name,
        image: product.images[0]
          ? {
              url:
                product.images[0].thumbnailUrl ??
                product.images[0].url,
              alt: product.images[0].alt ?? product.name,
            }
          : null,
        price: Number.isFinite(lowestPrice) ? lowestPrice : 0,
        inStock: availableVariants.length > 0,
      };
    });
  }
}
