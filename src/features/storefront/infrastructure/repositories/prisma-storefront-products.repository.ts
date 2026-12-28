import { prisma } from "@/shared/database/prisma";
import { resolveVariantPricing } from "@/shared/utils/variant-pricing";
import { categoryModule } from "@/features/categories/category.module";
import type { StorefrontProductFilters } from "../../presentation/schemas/storefront-product.schema";
import { Prisma } from "@/generated/prisma/client";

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
    // Find variants matching every selected attribute group.
    let matchingVariantIds: string[] | undefined;

    for (const valueIds of attributeGroups.values()) {
      const matchingVariants = await prisma.productVariant.findMany({
        where: {
          isActive: true,
          attributes: {
            some: {
              attributeValueId: { in: valueIds },
            },
          },
        },
        select: { id: true },
      });

      const currentIds = new Set(matchingVariants.map((item) => item.id));

      matchingVariantIds =
        matchingVariantIds === undefined
          ? [...currentIds]
          : matchingVariantIds.filter((id) => currentIds.has(id));

      if (matchingVariantIds.length === 0) {
        return {
          ...EMPTY_RESULT,
          attributes: availableAttributes,
          page: filters.page,
          limit: filters.limit,
        };
      }
    }

    const conditions: Prisma.Sql[] = [
      Prisma.sql`p."status" = 'ACTIVE'`,
      Prisma.sql`p."categoryId" IN (${Prisma.join(categoryIds)})`,
    ];

    if (filters.search) {
      const search = `%${filters.search}%`;

      conditions.push(Prisma.sql`
        (
          p."name" ILIKE ${search}
          OR p."slug" ILIKE ${search}
        )
      `);
    }

    if (filters.brandId) {
      conditions.push(Prisma.sql`
        p."brandId" = ${filters.brandId}
        AND EXISTS (
          SELECT 1
          FROM "Brand" b
          WHERE b."id" = p."brandId"
            AND b."isActive" = true
        )
      `);
    } else {
      conditions.push(Prisma.sql`
        (
          p."brandId" IS NULL
          OR EXISTS (
            SELECT 1
            FROM "Brand" b
            WHERE b."id" = p."brandId"
              AND b."isActive" = true
          )
        )
      `);
    }

    if (matchingVariantIds !== undefined) {
      conditions.push(Prisma.sql`
        v."id" IN (${Prisma.join(matchingVariantIds)})
      `);
    }

    if (filters.hasDiscount === true) {
      conditions.push(Prisma.sql`
        (
          v."discountIsActive" = true
          AND v."discountPrice" IS NOT NULL
          AND v."discountStartsAt" IS NOT NULL
          AND v."discountEndsAt" IS NOT NULL
          AND v."discountStartsAt" <= ${now}
          AND v."discountEndsAt" >= ${now}
          AND v."discountPrice" < v."price"
        )
      `);
    }

    const effectivePrice = Prisma.sql`
      CASE
        WHEN (
          v."discountIsActive" = true
          AND v."discountPrice" IS NOT NULL
          AND v."discountStartsAt" IS NOT NULL
          AND v."discountEndsAt" IS NOT NULL
          AND v."discountStartsAt" <= ${now}
          AND v."discountEndsAt" >= ${now}
          AND v."discountPrice" < v."price"
        )
        THEN v."discountPrice"
        ELSE v."price"
      END
    `;

    if (filters.minPrice !== undefined) {
      conditions.push(Prisma.sql`${effectivePrice} >= ${filters.minPrice}`);
    }

    if (filters.maxPrice !== undefined) {
      conditions.push(Prisma.sql`${effectivePrice} <= ${filters.maxPrice}`);
    }

    if (filters.inStock === true) {
      conditions.push(Prisma.sql`
        GREATEST(
          COALESCE(i."quantity", 0) - COALESCE(i."reservedQuantity", 0),
          0
        ) > 0
      `);
    }

    if (filters.inStock === false) {
      conditions.push(Prisma.sql`
        NOT EXISTS (
          SELECT 1
          FROM "ProductVariant" stock_v
          LEFT JOIN "Inventory" stock_i
            ON stock_i."variantId" = stock_v."id"
          WHERE stock_v."productId" = p."id"
            AND stock_v."isActive" = true
            AND GREATEST(
              COALESCE(stock_i."quantity", 0)
                - COALESCE(stock_i."reservedQuantity", 0),
              0
            ) > 0
        )
      `);
    }

    const whereSql = Prisma.join(conditions, " AND ");

    const sortSql =
      filters.sortBy === "price_asc"
        ? Prisma.sql`display_price ASC`
        : filters.sortBy === "price_desc"
          ? Prisma.sql`display_price DESC`
          : Prisma.sql`"created_at" DESC`;

    const pagination = await prisma.$queryRaw<
      { id: string | null; total: bigint }[]
    >(Prisma.sql`
      WITH matching_variants AS (
        SELECT
          p."id" AS product_id,
          p."createdAt" AS created_at,
          ${effectivePrice} AS effective_price,
          GREATEST(
            COALESCE(i."quantity", 0) - COALESCE(i."reservedQuantity", 0),
            0
          ) AS available_quantity
        FROM "Product" p
        INNER JOIN "ProductVariant" v
          ON v."productId" = p."id"
          AND v."isActive" = true
        LEFT JOIN "Inventory" i
          ON i."variantId" = v."id"
        WHERE ${whereSql}
      ),
      eligible_products AS (
        SELECT
          product_id,
          MAX(created_at) AS created_at,
          MIN(effective_price) FILTER (
            WHERE available_quantity > 0
          ) AS in_stock_price,
          MIN(effective_price) AS lowest_price
        FROM matching_variants
        GROUP BY product_id
      ),
      priced_products AS (
        SELECT
          product_id,
          created_at,
          COALESCE(in_stock_price, lowest_price) AS display_price
        FROM eligible_products
      ),
      counted AS (
        SELECT COUNT(*) AS total
        FROM priced_products
      ),
      page_items AS (
        SELECT product_id, display_price, created_at
        FROM priced_products
        ORDER BY ${sortSql}, product_id ASC
        OFFSET ${(filters.page - 1) * filters.limit}
        LIMIT ${filters.limit}
      )
      SELECT
        page_items.product_id AS id,
        counted.total AS total
      FROM counted
      LEFT JOIN page_items ON TRUE
    `);

    const total = Number(pagination[0]?.total ?? 0);
    const pageIds = pagination
      .map((item) => item.id)
      .filter((id): id is string => id !== null);

    if (pageIds.length === 0) {
      return {
        attributes: availableAttributes,
        items: [],
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages: Math.ceil(total / filters.limit),
      };
    }

    const products = await prisma.product.findMany({
      where: {
        id: { in: pageIds },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        badges: true,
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
          where: { isActive: true },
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

    const productOrder = new Map(pageIds.map((id, index) => [id, index]));

    products.sort(
      (a, b) => (productOrder.get(a.id) ?? 0) - (productOrder.get(b.id) ?? 0),
    );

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
              variant.inventory.quantity - variant.inventory.reservedQuantity,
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
          attributes: [...variant.attributes]
            .sort((a, b) => {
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
            })
            .map((item) => ({
              attributeId: item.attributeValue.attribute.id,

              attributeName: item.attributeValue.attribute.name,

              attributeSlug: item.attributeValue.attribute.slug,

              valueId: item.attributeValue.id,

              value: item.attributeValue.value,

              valueSlug: item.attributeValue.slug,
            })),

          attributeValueIds: variant.attributes.map((attribute) => ({
            attributeId: attribute.attributeValue.attribute.id,
            valueId: attribute.attributeValueId,
          })),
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

        if (filters.inStock === true && variant.availableQuantity <= 0) {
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

      const lowestPriceVariant = variantsForDisplay.reduce((lowest, current) =>
        current.price < lowest.price ? current : lowest,
      );

      return [
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          badges: product.badges,
          categoryName: product.category.name,
          brand: product.brand,
          image: product.images[0]
            ? {
                url: product.images[0].thumbnailUrl ?? product.images[0].url,
                alt: product.images[0].alt ?? product.name,
              }
            : null,
          price: lowestPriceVariant.price,
          compareAtPrice: lowestPriceVariant.compareAtPrice,
          hasDiscount: lowestPriceVariant.hasDiscount,
          variants,
          attributes,
          inStock: variants.some((variant) => variant.availableQuantity > 0),
          createdAt: product.createdAt,
        },
      ];
    });

    return {
      attributes: availableAttributes,
      items: filteredProducts,
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
    };
  }
}
