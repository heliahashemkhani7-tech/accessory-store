import { prisma } from "@/shared/database/prisma";
import { resolveVariantPricing } from "@/shared/utils/variant-pricing";

type RecommendationInput = {
  userId?: string;
  viewedProductIds: string[];
  limit?: number;
};

type ProductSignal = {
  id: string;
  categoryId: string;
  brandId: string | null;
  price: number;
  attributes: Set<string>;
  weight: number;
};

export class PrismaPersonalizedRecommendationsRepository {
  async findMany(input: RecommendationInput) {
    const signals = new Map<string, number>();

    const addSignal = (id: string, weight: number) => {
      signals.set(id, (signals.get(id) ?? 0) + weight);
    };

    for (const id of input.viewedProductIds.slice(0, 8)) {
      addSignal(id, 1);
    }

    if (input.userId) {
      const [wishlist, cart, orders] = await Promise.all([
        prisma.wishlistItem.findMany({
          where: { wishlist: { userId: input.userId } },
          select: { productId: true },
          take: 100,
        }),
        prisma.cartItem.findMany({
          where: { cart: { userId: input.userId } },
          select: { variant: { select: { productId: true } } },
          take: 100,
        }),
        prisma.orderItem.findMany({
          where: {
            order: {
              userId: input.userId,
              status: { notIn: ["CANCELLED", "REFUNDED"] },
            },
            productId: { not: null },
          },
          select: { productId: true },
          take: 200,
          orderBy: { createdAt: "desc" },
        }),
      ]);

      wishlist.forEach((item) => addSignal(item.productId, 5));
      cart.forEach((item) => addSignal(item.variant.productId, 4));
      orders.forEach((item) => {
        if (item.productId) addSignal(item.productId, 6);
      });
    }

    const seedIds = [...signals.keys()].slice(0, 100);
    if (seedIds.length === 0) return [];

    const seedProducts = await prisma.product.findMany({
      where: {
        id: { in: seedIds },
        status: "ACTIVE",
      },
      select: {
        id: true,
        categoryId: true,
        brandId: true,
        variants: {
          where: { isActive: true },
          select: {
            price: true,
            discountPrice: true,
            discountIsActive: true,
            discountStartsAt: true,
            discountEndsAt: true,
            attributes: {
              select: { attributeValueId: true },
            },
          },
        },
      },
    });

    const now = new Date();
    const profiles: ProductSignal[] = seedProducts.map((product) => {
      const prices = product.variants.map((variant) =>
        resolveVariantPricing(
          {
            price: Number(variant.price),
            compareAtPrice: null,
            discountPrice:
              variant.discountPrice === null
                ? null
                : Number(variant.discountPrice),
            discountIsActive: variant.discountIsActive,
            discountStartsAt: variant.discountStartsAt,
            discountEndsAt: variant.discountEndsAt,
          },
          now,
        ).price,
      );

      return {
        id: product.id,
        categoryId: product.categoryId,
        brandId: product.brandId,
        price: prices.length
          ? prices.reduce((sum, price) => sum + price, 0) / prices.length
          : 0,
        attributes: new Set(
          product.variants.flatMap((variant) =>
            variant.attributes.map((attribute) => attribute.attributeValueId),
          ),
        ),
        weight: signals.get(product.id) ?? 1,
      };
    });

    const categoryIds = [...new Set(profiles.map((item) => item.categoryId))];
    const brandIds = [
      ...new Set(
        profiles.flatMap((item) => (item.brandId ? [item.brandId] : [])),
      ),
    ];
    const attributeIds = [
      ...new Set(profiles.flatMap((item) => [...item.attributes])),
    ];

    const candidates = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        id: { notIn: seedIds },
        OR: [
          { categoryId: { in: categoryIds } },
          ...(brandIds.length ? [{ brandId: { in: brandIds } }] : []),
          ...(attributeIds.length
            ? [{ variants: { some: { isActive: true, attributes: { some: { attributeValueId: { in: attributeIds } } } } } }]
            : []),
        ],
        variants: { some: { isActive: true } },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        categoryId: true,
        category: { select: { name: true } },
        brand: {
          select: { id: true, name: true, slug: true, logo: true },
        },
        images: {
          orderBy: [
            { isPrimary: "desc" },
            { sortOrder: "asc" },
            { createdAt: "asc" },
          ],
          take: 1,
          select: { url: true, thumbnailUrl: true, alt: true },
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
              select: { quantity: true, reservedQuantity: true },
            },
            attributes: {
              select: { attributeValueId: true },
            },
          },
        },
      },
      take: 120,
    });

    const ranked = candidates
      .map((product) => {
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

          const available = variant.inventory
            ? Math.max(
                0,
                variant.inventory.quantity -
                  variant.inventory.reservedQuantity,
              )
            : 0;

          return {
            price: pricing.price,
            compareAtPrice: pricing.compareAtPrice,
            available,
            attributes: variant.attributes.map(
              (attribute) => attribute.attributeValueId,
            ),
          };
        });

        const availableVariants = variants.filter(
          (variant) => variant.available > 0,
        );
        if (!availableVariants.length) return null;

        const productAttributes = new Set(
          variants.flatMap((variant) => variant.attributes),
        );

        let score = 0;

        for (const profile of profiles) {
          let similarity = 0;

          if (profile.categoryId === product.categoryId) similarity += 5;
          if (
            profile.brandId &&
            profile.brandId === product.brand?.id
          ) similarity += 3;

          let sharedAttributes = 0;
          for (const attribute of profile.attributes) {
            if (productAttributes.has(attribute)) sharedAttributes++;
          }
          similarity += Math.min(sharedAttributes, 3) * 1.5;

          if (profile.price > 0) {
            const candidatePrice =
              availableVariants.reduce(
                (sum, variant) => sum + variant.price,
                0,
              ) / availableVariants.length;

            const difference =
              Math.abs(candidatePrice - profile.price) / profile.price;

            if (difference <= 0.2) similarity += 2;
            else if (difference <= 0.5) similarity += 1;
          }

          score += similarity * profile.weight;
        }

        const lowest = availableVariants.reduce((a, b) =>
          a.price <= b.price ? a : b,
        );

        return {
          score,
          product: {
            id: product.id,
            name: product.name,
            slug: product.slug,
            categoryName: product.category.name,
            brand: product.brand,
            image: product.images[0]
              ? {
                  url:
                    product.images[0].thumbnailUrl ??
                    product.images[0].url,
                  alt: product.images[0].alt ?? product.name,
                }
              : null,
            price: lowest.price,
            compareAtPrice: lowest.compareAtPrice,
            hasDiscount:
              lowest.compareAtPrice !== null &&
              lowest.compareAtPrice > lowest.price,
            inStock: true,
          },
        };
      })
      .filter(
        (
          item,
        ): item is NonNullable<typeof item> => item !== null && item.score > 0,
      )
      .sort((a, b) => b.score - a.score);

    return ranked.slice(0, input.limit ?? 8).map((item) => item.product);
  }
}
