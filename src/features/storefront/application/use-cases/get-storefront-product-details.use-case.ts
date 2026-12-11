import type { PrismaStorefrontProductDetailsRepository } from "../../infrastructure/repositories/prisma-storefront-product-details.repository";

export class GetStorefrontProductDetailsUseCase {
  constructor(
    private readonly repository: PrismaStorefrontProductDetailsRepository,
  ) {}

  async execute(slug: string) {
    return this.repository.findBySlug(slug);
  }
}