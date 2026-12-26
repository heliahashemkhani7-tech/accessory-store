import { PrismaStorefrontRepository } from "./infrastructure/repositories/prisma-storefront.repository";
import { PrismaStorefrontSearchRepository } from "./infrastructure/repositories/prisma-storefront-search.repository";
import { SearchStorefrontSuggestionsUseCase } from "./application/use-cases/search-storefront-suggestions.use-case";
import { GetHomepageDataUseCase } from "./application/use-cases/get-homepage-data.use-case";
import { PrismaStorefrontProductsRepository } from "./infrastructure/repositories/prisma-storefront-products.repository";
import { ListStorefrontProductsUseCase } from "./application/use-cases/list-storefront-products.use-case";
import { PrismaStorefrontProductDetailsRepository } from "./infrastructure/repositories/prisma-storefront-product-details.repository";
import { GetStorefrontProductDetailsUseCase } from "./application/use-cases/get-storefront-product-details.use-case";

const storefrontRepository = new PrismaStorefrontRepository();
const storefrontSearchRepository = new PrismaStorefrontSearchRepository();
const storefrontProductsRepository = new PrismaStorefrontProductsRepository();
const storefrontProductDetailsRepository =
  new PrismaStorefrontProductDetailsRepository();

export const storefrontModule = {
  searchSuggestions: new SearchStorefrontSuggestionsUseCase(storefrontSearchRepository),
  getHomepageData: new GetHomepageDataUseCase(storefrontRepository),
  listProducts: new ListStorefrontProductsUseCase(storefrontProductsRepository),
  getProductDetails: new GetStorefrontProductDetailsUseCase(
    storefrontProductDetailsRepository,
  ),
};