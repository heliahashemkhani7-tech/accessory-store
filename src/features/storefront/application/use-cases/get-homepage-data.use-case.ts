import type { PrismaStorefrontRepository } from "../../infrastructure/repositories/prisma-storefront.repository";

export class GetHomepageDataUseCase {
  constructor(
    private readonly storefrontRepository: PrismaStorefrontRepository,
  ) {}

  async execute() {
    return this.storefrontRepository.getHomepageData();
  }
}