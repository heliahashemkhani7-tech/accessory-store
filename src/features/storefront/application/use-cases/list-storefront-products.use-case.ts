import type { StorefrontProductFilters } from "../../presentation/schemas/storefront-product.schema";
import type { PrismaStorefrontProductsRepository } from "../../infrastructure/repositories/prisma-storefront-products.repository";

export class ListStorefrontProductsUseCase {
  constructor(
    private readonly repository: PrismaStorefrontProductsRepository,
  ) {}

  async execute(filters: StorefrontProductFilters) {
    return this.repository.findMany(filters);
  }
}