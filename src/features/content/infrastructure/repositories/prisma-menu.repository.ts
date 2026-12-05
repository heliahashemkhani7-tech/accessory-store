import { prisma } from "@/shared/database/prisma";
import type {
  MenuRepository,
  CreateMenuInput,
  UpdateMenuInput,
  CreateMenuItemInput,
  UpdateMenuItemInput,
} from "../../domain/repositories/menu.repository";
import type {
  MenuEntity,
  MenuItemEntity,
  MenuWithItemsEntity,
} from "../../domain/entities/menu.entity";

export class PrismaMenuRepository implements MenuRepository {
  async findMany(includeInactive = false): Promise<MenuWithItemsEntity[]> {
    return prisma.menu.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: {
        items: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string): Promise<MenuWithItemsEntity | null> {
    return prisma.menu.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });
  }

  async findByLocation(location: string): Promise<MenuWithItemsEntity | null> {
    return prisma.menu.findUnique({
      where: { location },
      include: {
        items: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });
  }

  async create(input: CreateMenuInput): Promise<MenuEntity> {
    return prisma.menu.create({
      data: {
        name: input.name,
        location: input.location,
        isActive: input.isActive ?? true,
      },
    });
  }

  async update(id: string, input: UpdateMenuInput): Promise<MenuEntity> {
    return prisma.menu.update({
      where: { id },
      data: input,
    });
  }

  async delete(id: string): Promise<MenuEntity> {
    return prisma.$transaction(async (tx) => {
      await tx.menuItem.updateMany({
        where: { menuId: id },
        data: { parentId: null },
      });

      await tx.menuItem.deleteMany({
        where: { menuId: id },
      });

      return tx.menu.delete({
        where: { id },
      });
    });
  }

  async findItemById(
    menuId: string,
    itemId: string,
  ): Promise<MenuItemEntity | null> {
    return prisma.menuItem.findFirst({
      where: { id: itemId, menuId },
    });
  }

  async findItemsByMenuId(menuId: string): Promise<MenuItemEntity[]> {
    return prisma.menuItem.findMany({
      where: { menuId },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  }

  async createItem(
    menuId: string,
    input: CreateMenuItemInput,
  ): Promise<MenuItemEntity> {
    return prisma.menuItem.create({
      data: {
        menuId,
        title: input.title,
        url: input.url,
        parentId: input.parentId ?? null,
        sortOrder: input.sortOrder ?? 0,
        isActive: input.isActive ?? true,
      },
    });
  }

  async updateItem(
    menuId: string,
    itemId: string,
    input: UpdateMenuItemInput,
  ): Promise<MenuItemEntity> {
    return prisma.menuItem.update({
      where: { id: itemId, menuId },
      data: input,
    });
  }

  async deleteItem(
    menuId: string,
    itemId: string,
  ): Promise<MenuItemEntity> {
    return prisma.menuItem.delete({
      where: { id: itemId, menuId },
    });
  }
}
