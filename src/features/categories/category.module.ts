import { PrismaCategoryRepository } from "./infrastructure/repositories/prisma-category.repository";
import { ManageCategoriesUseCase } from "./application/use-cases/manage-categories.use-case";

const categoryRepository = new PrismaCategoryRepository();

export const categoryModule = new ManageCategoriesUseCase(categoryRepository);
