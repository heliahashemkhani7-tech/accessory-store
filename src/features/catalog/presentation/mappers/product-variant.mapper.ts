import type { ProductVariant } from "@/generated/prisma/client";
import type { ProductVariantEntity } from "../../domain/entities/product-variant.entity";

type VariantWithAttributes = ProductVariant & {
  attributes: {
    attributeValue: {
      id: string;
      value: string;
      attributeId: string;
      attribute: { name: string };
    };
  }[];
};

export function toProductVariantEntity(
  variant: VariantWithAttributes,
): ProductVariantEntity {
  return {
    id: variant.id,
    productId: variant.productId,
    sku: variant.sku,
    name: variant.name,
    price: Number(variant.price),
    compareAtPrice:
      variant.compareAtPrice === null ? null : Number(variant.compareAtPrice),

    discountPrice:
      variant.discountPrice === null ? null : Number(variant.discountPrice),
    discountStartsAt: variant.discountStartsAt,
    discountEndsAt: variant.discountEndsAt,
    discountIsActive: variant.discountIsActive,

    isActive: variant.isActive,
    attributes: variant.attributes.map(({ attributeValue }) => ({
      attributeValueId: attributeValue.id,
      value: attributeValue.value,
      attributeId: attributeValue.attributeId,
      attributeName: attributeValue.attribute.name,
    })),
    createdAt: variant.createdAt,
    updatedAt: variant.updatedAt,
  };
}
