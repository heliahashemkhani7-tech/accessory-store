import { prisma } from "@/shared/database/prisma";
import { categoryModule } from "@/features/categories/category.module";
import { bannerModule } from "@/features/content/banner.module";

const HOMEPAGE_PRODUCT_LIMIT = 8;
const HOMEPAGE_CATEGORY_LIMIT = 8;

export class PrismaStorefrontRepository {
  async getHomepageData() {
    const now = new Date();

    const [products, categories, banners] = await Promise.all([
      prisma.product.findMany({
        where: {
          status: "ACTIVE",
          variants: {
            some: {
              isActive: true,
            },
          },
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
      }),
      categoryModule.list(false),
      bannerModule.list(false),
    ]);

    const homepageProducts = products.map((product) => {
      const variants = product.variants.map((variant) => {
        const hasValidDiscount =
          variant.discountIsActive &&
          variant.discountPrice !== null &&
          variant.discountStartsAt !== null &&
          variant.discountEndsAt !== null &&
          variant.discountStartsAt <= now &&
          variant.discountEndsAt >= now;

        const regularPrice = Number(variant.price);
        const effectivePrice = hasValidDiscount
          ? Number(variant.discountPrice)
          : regularPrice;

        const availableQuantity = variant.inventory
          ? Math.max(
              0,
              variant.inventory.quantity -
                variant.inventory.reservedQuantity,
            )
          : 0;

        return {
          price: effectivePrice,
          compareAtPrice: hasValidDiscount
            ? regularPrice
            : variant.compareAtPrice !== null
              ? Number(variant.compareAtPrice)
              : null,
          hasDiscount: hasValidDiscount,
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