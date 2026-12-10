import { PrismaStorefrontRepository } from "./infrastructure/repositories/prisma-storefront.repository";
import { GetHomepageDataUseCase } from "./application/use-cases/get-homepage-data.use-case";
import { PrismaStorefrontProductsRepository } from "./infrastructure/repositories/prisma-storefront-products.repository";
import { ListStorefrontProductsUseCase } from "./application/use-cases/list-storefront-products.use-case";

const storefrontRepository = new PrismaStorefrontRepository();
const storefrontProductsRepository = new PrismaStorefrontProductsRepository();

export const storefrontModule = {
  getHomepageData: new GetHomepageDataUseCase(storefrontRepository),
  listProducts: new ListStorefrontProductsUseCase(storefrontProductsRepository),
};