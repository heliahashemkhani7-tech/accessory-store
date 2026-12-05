import type { ProductImage } from "@/generated/prisma/client";
import type { ProductImageEntity } from "../../domain/entities/product-image.entity";

export function toProductImageEntity(
  image: ProductImage,
): ProductImageEntity {
  return {
    id: image.id,
    productId: image.productId,
    fileId: image.fileId,
    url: image.url,
    thumbnailUrl: image.thumbnailUrl,
    alt: image.alt,
    sortOrder: image.sortOrder,
    isPrimary: image.isPrimary,
    createdAt: image.createdAt,
  };
}