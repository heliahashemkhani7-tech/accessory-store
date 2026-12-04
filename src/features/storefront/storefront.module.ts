import { PrismaStorefrontRepository } from "./infrastructure/repositories/prisma-storefront.repository";
import { GetHomepageDataUseCase } from "./application/use-cases/get-homepage-data.use-case";

const storefrontRepository = new PrismaStorefrontRepository();

export const storefrontModule = {
  getHomepageData: new GetHomepageDataUseCase(storefrontRepository),
};