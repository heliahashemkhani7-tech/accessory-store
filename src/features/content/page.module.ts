import { PrismaPageRepository } from "./infrastructure/repositories/prisma-page.repository";
import { ManagePagesUseCase } from "./application/use-cases/manage-pages.use-case";

const pageRepository = new PrismaPageRepository();

export const pageModule = new ManagePagesUseCase(pageRepository);
