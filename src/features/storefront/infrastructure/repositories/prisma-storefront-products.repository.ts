import { prisma } from "@/shared/database/prisma";
import { resolveVariantPricing } from "@/shared/utils/variant-pricing";
import { categoryModule } from "@/features/categories/category.module";
import type { StorefrontProductFilters } from "../../presentation/schemas/storefront-product.schema";

const EMPTY_RESULT = {
  items: [],
  attributes: [],
  total: 0,
  page: 1,
  limit: 12,
  totalPages: 0,
};

export class PrismaStorefrontProductsRepository {
  async findMany(filters: StorefrontProductFilters) {
    const now = new Date();
    const categories = await categoryModule.list(false);
    const activeCategoryIds = categories.map((category) => category.id);

    if (activeCategoryIds.length === 0) {
      return {
        ...EMPTY_RESULT,
        page: filters.page,
        limit: filters.limit,
      };
    }

    let selectedCategoryId: string | undefined;

    if (filters.category) {
      const selectedCategory = categories.find(
        (category) => category.slug === filters.category,
      );

      if (!selectedCategory) {
        return {
          ...EMPTY_RESULT,
          page: filters.page,
          limit: filters.limit,
        };
      }

      selectedCategoryId = selectedCategory.id;
    }

    const categoryIds = selectedCategoryId
      ? [selectedCategoryId]
      : activeCategoryIds;

    // Build dynamic filter options from active products and variants.
    const filterProducts = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        categoryId: { in: categoryIds },
        variants: {
          some: { isActive: true },
        },
      },
      select: {
        category: {
          select: {
            attributes: {
              select: {
                attribute: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
        variants: {
          where: { isActive: true },
          select: {
            attributes: {
              select: {
                attributeValue: {
                  select: {
                    id: true,
                    value: true,
                    slug: true,
                    attribute: {
                      select: { id: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    const attributeDefinitions = new Map<
      string,
      { id: string; name: string; slug: string }
    >();

    const availableValues = new Map<
      string,
      Map<string, { id: string; value: string; slug: string }>
    >();

    for (const product of filterProducts) {
      const categoryAttributes = product.category.attributes.map(
        (item) => item.attribute,
      );

      for (const attribute of categoryAttributes) {
        attributeDefinitions.set(attribute.id, attribute);
      }

      const categoryAttributeIds = new Set(
        categoryAttributes.map((attribute) => attribute.id),
      );

      for (const variant of product.variants) {
        for (const item of variant.attributes) {
          const attribute = item.attributeValue.attribute;
          const value = item.attributeValue;

          if (!categoryAttributeIds.has(attribute.id)) {
            continue;
          }

          let values = availableValues.get(attribute.id);

          if (!values) {
            values = new Map();
            availableValues.set(attribute.id, values);
          }

          values.set(value.id, {
            id: value.id,
            value: value.value,
            slug: value.slug,
          });
        }
      }
    }

    const availableAttributes = Array.from(
      attributeDefinitions.values(),
    ).flatMap((attribute) => {
      const values = availableValues.get(attribute.id);

      if (!values?.size) {
        return [];
      }

      return [
        {
          ...attribute,
          values: Array.from(values.values()).sort((a, b) =>
            a.value.localeCompare(b.value, "fa"),
          ),
        },
      ];
    });

    const selectedValueIds = filters.attributeValueIds ?? [];
    const attributeGroups = new Map<string, string[]>();

    if (selectedValueIds.length > 0) {
      const validValues = await prisma.attributeValue.findMany({
        where: {
          id: { in: selectedValueIds },
          attribute: {
            categories: {
              some: {
                categoryId: { in: categoryIds },
              },
            },
          },
        },
        select: {
          id: true,
          attributeId: true,
        },
      });

      if (validValues.length !== selectedValueIds.length) {
        return {
          ...EMPTY_RESULT,
          page: filters.page,
          limit: filters.limit,
        };
      }

      for (const value of validValues) {
        const group = attributeGroups.get(value.attributeId) ?? [];
        group.push(value.id);
        attributeGroups.set(value.attributeId, group);
      }
    }

    const products = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        categoryId: { in: categoryIds },
        AND: [
          ...(filters.search
            ? [
                {
                  OR: [
                    { name: { contains: filters.search, mode: "insensitive" as const } },
                    { slug: { contains: filters.search, mode: "insensitive" as const } },
                  ],
                },
              ]
            : []),
          filters.brandId
            ? {
                brandId: filters.brandId,
                brand: { is: { isActive: true } },
              }
            : {
                OR: [
                  { brandId: null },
                  { brand: { is: { isActive: true } } },
                ],
              },
        ],
        variants: {
          some: {
            isActive: true,
          },
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        category: {
          select: {
            name: true,
            attributes: {
              select: {
                attribute: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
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
            id: true,
            sku: true,
            name: true,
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
            attributes: {
              select: {
                attributeValueId: true,
                attributeValue: {
                  select: {
                    id: true,
                    value: true,
                    slug: true,
                    attribute: {
                      select: {
                        id: true,
                        name: true,
                        slug: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    const filteredProducts = products.flatMap((product) => {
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
          id: variant.id,
          sku: variant.sku,
          name: variant.name,
          price: pricing.price,
          regularPrice: pricing.regularPrice,
          compareAtPrice: pricing.compareAtPrice,
          hasDiscount: pricing.hasDiscount,
          availableQuantity,
          attributes: [...variant.attributes].sort((a, b) => {
            const priority = (slug: string) =>
              slug === "color" ? 0 : slug === "material" ? 1 : 2;
            const difference =
              priority(a.attributeValue.attribute.slug) -
              priority(b.attributeValue.attribute.slug);

            return difference !== 0
              ? difference
              : a.attributeValue.attribute.name.localeCompare(
                  b.attributeValue.attribute.name,
                  "fa",
                );
          }).map((item) => ({

            attributeId: item.attributeValue.attribute.id,

            attributeName: item.attributeValue.attribute.name,

            attributeSlug: item.attributeValue.attribute.slug,

            valueId: item.attributeValue.id,

            value: item.attributeValue.value,

            valueSlug: item.attributeValue.slug,

          })),

          attributeValueIds: variant.attributes.map(
            (attribute) => ({
              attributeId: attribute.attributeValue.attribute.id,
              valueId: attribute.attributeValueId,
            }),
          ),
        };
      });

      if (
        filters.inStock === false &&
        variants.some((variant) => variant.availableQuantity > 0)
      ) {
        return [];
      }

      const matchingVariants = variants.filter((variant) => {

        if (filters.hasDiscount === true && !variant.hasDiscount) {

          return false;

        }

        if (
          filters.minPrice !== undefined &&
          variant.price < filters.minPrice
        ) {
          return false;
        }

        if (
          filters.maxPrice !== undefined &&
          variant.price > filters.maxPrice
        ) {
          return false;
        }

        if (
          filters.inStock === true &&
          variant.availableQuantity <= 0
        ) {
          return false;
        }

        for (const [attributeId, valueIds] of attributeGroups) {
          const hasMatchingValue = variant.attributeValueIds.some(
            (attribute) =>
              attribute.attributeId === attributeId &&
              valueIds.includes(attribute.valueId),
          );

          if (!hasMatchingValue) return false;
        }

        return true;
      });

      if (matchingVariants.length === 0) return [];

      const categoryAttributes = product.category.attributes.map(
        (item) => item.attribute,
      );

      const categoryAttributeIds = new Set(
        categoryAttributes.map((attribute) => attribute.id),
      );

      const attributeValues = new Map<
        string,
        Map<
          string,
          {
            id: string;
            value: string;
            slug: string;
            variantIds: string[];
          }
        >
      >();

      for (const variant of variants) {
        for (const attribute of variant.attributes) {
          if (!categoryAttributeIds.has(attribute.attributeId)) {
            continue;
          }

          let values = attributeValues.get(attribute.attributeId);

          if (!values) {
            values = new Map();
            attributeValues.set(attribute.attributeId, values);
          }

          const existingValue = values.get(attribute.valueId);

          if (existingValue) {
            existingValue.variantIds.push(variant.id);
          } else {
            values.set(attribute.valueId, {
              id: attribute.valueId,
              value: attribute.value,
              slug: attribute.valueSlug,
              variantIds: [variant.id],
            });
          }
        }
      }

      const attributes = categoryAttributes.flatMap((attribute) => {
        const values = attributeValues.get(attribute.id);

        if (!values || values.size === 0) {
          return [];
        }

        return [
          {
            id: attribute.id,
            name: attribute.name,
            slug: attribute.slug,
            values: Array.from(values.values()),
          },
        ];
      });

      const availableMatchingVariants = matchingVariants.filter(
        (variant) => variant.availableQuantity > 0,
      );

      const variantsForDisplay =
        availableMatchingVariants.length > 0
          ? availableMatchingVariants
          : matchingVariants;

      const lowestPriceVariant = variantsForDisplay.reduce(
        (lowest, current) =>
          current.price < lowest.price ? current : lowest,
      );

      return [
        {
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
          variants,
          attributes,
          inStock: variants.some(
            (variant) => variant.availableQuantity > 0,
          ),
          createdAt: product.createdAt,
        },
      ];
    });

    if (filters.sortBy === "price_asc") {
      filteredProducts.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === "price_desc") {
      filteredProducts.sort((a, b) => b.price - a.price);
    } else {
      filteredProducts.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    }

    const total = filteredProducts.length;
    const startIndex = (filters.page - 1) * filters.limit;

    return {
      attributes: availableAttributes,
      items: filteredProducts
        .slice(startIndex, startIndex + filters.limit)
        .map(({ createdAt: _createdAt, ...product }) => product),
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
    };
  }
}
