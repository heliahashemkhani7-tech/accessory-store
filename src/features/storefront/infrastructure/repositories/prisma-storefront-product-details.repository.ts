import { prisma } from "@/shared/database/prisma";
import { resolveVariantPricing } from "@/shared/utils/variant-pricing";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class PrismaStorefrontProductDetailsRepository {
  async findBySlug(slug: string) {
    const product = await prisma.product.findFirst({
      where: {
        slug,
        status: "ACTIVE",
        category: {
          is: {
            isActive: true,
          },
        },
        OR: [
          { brandId: null },
          {
            brand: {
              is: {
                isActive: true,
              },
            },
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
        description: true,
        preparationMinDays: true,
        preparationMaxDays: true,
        specifications: {
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          select: {
            id: true,
            name: true,
            value: true,
            sortOrder: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            sizeGuide: {
              select: {
                title: true,
                description: true,
                instructions: true,
                imageUrl: true,
                columns: true,
                rows: true,
              },
            },
            parent: {
              select: {
                sizeGuide: {
                  select: {
                    title: true,
                    description: true,
                    instructions: true,
                    imageUrl: true,
                    columns: true,
                    rows: true,
                  },
                },
                parent: {
                  select: {
                    sizeGuide: {
                      select: {
                        title: true,
                        description: true,
                        instructions: true,
                        imageUrl: true,
                        columns: true,
                        rows: true,
                      },
                    },
                  },
                },
              },
            },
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
            description: true,
            logo: true,
          },
        },
        images: {
          orderBy: [
            { isPrimary: "desc" },
            { sortOrder: "asc" },
            { createdAt: "asc" },
          ],
          select: {
            id: true,
            url: true,
            thumbnailUrl: true,
            alt: true,
            isPrimary: true,
            sortOrder: true,
          },
        },
        variants: {
          where: {
            isActive: true,
          },
          orderBy: {
            createdAt: "asc",
          },
          select: {
            id: true,
            sku: true,
            name: true,
            price: true,
            compareAtPrice: true,
            discountPrice: true,
            discountStartsAt: true,
            discountEndsAt: true,
            discountIsActive: true,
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

    if (!product) {
      throw new AppError({
        code: ERROR_CODES.NOT_FOUND,
        message: "محصول موردنظر پیدا نشد یا در حال حاضر قابل نمایش نیست.",
        statusCode: 404,
      });
    }

    const now = new Date();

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
        discountStartsAt: pricing.hasDiscount ? variant.discountStartsAt : null,
        discountEndsAt: pricing.hasDiscount ? variant.discountEndsAt : null,
        availableQuantity,
        inStock: availableQuantity > 0,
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
      };
    });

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

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      preparationMinDays: product.preparationMinDays,
      preparationMaxDays: product.preparationMaxDays,
      specifications: product.specifications,
      category: {
        id: product.category.id,
        name: product.category.name,
        slug: product.category.slug,
        sizeGuide:
          product.category.sizeGuide ??
          product.category.parent?.sizeGuide ??
          product.category.parent?.parent?.sizeGuide ??
          null,
      },
      brand: product.brand,
      images: product.images.map((image) => ({
        id: image.id,
        url: image.url,
        thumbnailUrl: image.thumbnailUrl,
        alt: image.alt ?? product.name,
        isPrimary: image.isPrimary,
        sortOrder: image.sortOrder,
      })),
      attributes,
      variants,
      inStock: variants.some((variant) => variant.inStock),
      priceRange: {
        min: Math.min(...variants.map((variant) => variant.price)),
        max: Math.max(...variants.map((variant) => variant.price)),
      },
    };
  }
}
