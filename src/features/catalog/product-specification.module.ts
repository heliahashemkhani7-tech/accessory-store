import { PrismaProductRepository } from "./infrastructure/repositories/prisma-product.repository";
import { PrismaProductSpecificationRepository } from "./infrastructure/repositories/prisma-product-specification.repository";
import { ReplaceProductSpecificationsUseCase } from "./application/use-cases/replace-product-specifications.use-case";

const productRepository = new PrismaProductRepository();
const specificationRepository = new PrismaProductSpecificationRepository();

export const productSpecificationModule = {
  listByProduct: {
    execute: (productId: string) =>
      specificationRepository.findByProductId(productId),
  },
  replace: new ReplaceProductSpecificationsUseCase(
    productRepository,
    specificationRepository,
  ),
};