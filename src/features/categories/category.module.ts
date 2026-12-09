import { PrismaCategoryRepository } from "./infrastructure/repositories/prisma-category.repository";
import { ManageCategoriesUseCase } from "./application/use-cases/manage-categories.use-case";
import { mediaModule } from "@/features/media/media.module";

const categoryRepository = new PrismaCategoryRepository();

export const categoryModule = new ManageCategoriesUseCase(categoryRepository, mediaModule.verify);
