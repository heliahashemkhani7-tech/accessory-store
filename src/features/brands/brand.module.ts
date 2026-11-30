import { PrismaBrandRepository } from "./infrastructure/repositories/prisma-brand.repository";
import { ManageBrandsUseCase } from "./application/use-cases/manage-brands.use-case";

const brandRepository = new PrismaBrandRepository();

export const brandModule = new ManageBrandsUseCase(brandRepository);
