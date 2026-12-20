import { prisma } from "@/shared/database/prisma";
import { resolveVariantPricing } from "@/shared/utils/variant-pricing";
import { categoryModule } from "@/features/categories/category.module";
import { bannerModule } from "@/features/content/banner.module";

const HOMEPAGE_PRODUCT_LIMIT = 8;
const HOMEPAGE_CATEGORY_LIMIT = 8;

export class PrismaStorefrontRepository {
  async getHomepageData() {
    const now = new Date();

    const products = await prisma.product.findMany({
        where: {
          status: "ACTIVE",
          variants: {
            some: {
              isActive: true,
            },
          },
          OR: [
            { brandId: null },
            { brand: { is: { isActive: true } } },
          ],
        },
        orderBy: {
          createdAt: "desc",
        },
        take: HOMEPAGE_PRODUCT_LIMIT,
        select: {
          id: true,
          name: true,
          slug: true,
          category: {
            select: {
              name: true,
            },
          },
          brand: {
            select: {
              id: true,
              name: true,
              slug: true,
              logo: true,
            },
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
            where: {
              isActive: true,
            },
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

    const categories = await categoryModule.list(false);
    const banners = await bannerModule.list(false);

    const homepageProducts = products.map((product) => {
      const variants = product.variants.map((variant) => {
        const regularPrice = Number(variant.price);
        const pricing = resolveVariantPricing(
          {
            price: regularPrice,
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
          compareAtPrice: pricing.compareAtPrice,
          hasDiscount: pricing.hasDiscount,
          availableQuantity,
        };
      });

      const lowestPriceVariant = variants.reduce((lowest, current) =>
        current.price < lowest.price ? current : lowest,
      );

      return {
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
        price: lowestPriceVariant.price,
        compareAtPrice: lowestPriceVariant.compareAtPrice,
        hasDiscount: lowestPriceVariant.hasDiscount,
        inStock: variants.some(
          (variant) => variant.availableQuantity > 0,
        ),
      };
    });

    return {
      products: homepageProducts,
      categories: categories
        .filter((category) => category.parentId === null)
        .slice(0, HOMEPAGE_CATEGORY_LIMIT),
      banners,
    };
  }
}