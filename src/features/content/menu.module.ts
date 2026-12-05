import { ManageMenusUseCase } from "./application/use-cases/manage-menus.use-case";
import { PrismaMenuRepository } from "./infrastructure/repositories/prisma-menu.repository";

const menuRepository = new PrismaMenuRepository();

export const menuModule = new ManageMenusUseCase(menuRepository);
