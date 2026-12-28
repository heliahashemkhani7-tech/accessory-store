
import type { Product } from "@/generated/prisma/client";
import type { ProductEntity } from "../../domain/entities/product.entity";

export function toProductEntity(product: Product): ProductEntity {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    preparationMinDays: product.preparationMinDays,
    preparationMaxDays: product.preparationMaxDays,
    status: product.status,
    categoryId: product.categoryId,
    brandId: product.brandId,
    badges: product.badges,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}
