import { prisma } from "@/shared/database/prisma";
import type {
  CategoryRepository,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../../domain/repositories/category.repository";
import type { CategoryEntity } from "../../domain/entities/category.entity";

function toEntity(category: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  mediaId: string | null;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}): CategoryEntity {
  return category;
}

export class PrismaCategoryRepository implements CategoryRepository {
  async findMany(includeInactive = false) {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    if (includeInactive) {
      return categories.map(toEntity);
    }

    const categoriesById = new Map(
      categories.map((category) => [category.id, category]),
    );

    const activeCategories = categories.filter((category) => {
      if (!category.isActive) return false;

      let current = category;

      while (current.parentId) {
        const parent = categoriesById.get(current.parentId);

        if (!parent || !parent.isActive) {
          return false;
        }

        current = parent;
      }

      return true;
    });

    return activeCategories.map(toEntity);
  }

  async findById(id: string) {
    const category = await prisma.category.findUnique({ where: { id } });
    return category ? toEntity(category) : null;
  }

  async create(input: CreateCategoryInput) {
    const category = await prisma.category.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
        image: input.image ?? null,
        mediaId: input.mediaId ?? null,
        parentId: input.parentId ?? null,
        isActive: input.isActive ?? true,
        sortOrder: input.sortOrder ?? 0,
      },
    });
    return toEntity(category);
  }

  async update(id: string, input: UpdateCategoryInput) {
    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.image !== undefined ? { image: input.image } : {}),
        ...(input.mediaId !== undefined ? { mediaId: input.mediaId } : {}),
        ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.sortOrder !== undefined
          ? { sortOrder: input.sortOrder }
          : {}),
      },
    });
    return toEntity(category);
  }

  async deactivate(id: string) {
    const category = await prisma.category.update({
      where: { id },
      data: { isActive: false },
    });
    return toEntity(category);
  }

  async slugExists(slug: string, excludeId?: string) {
    const category = await prisma.category.findFirst({
      where: {
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    return Boolean(category);
  }

  async getParentDepth(parentId: string) {
    let depth = 1;
    let currentId: string | null = parentId;

    while (currentId) {
      const parent: { parentId: string | null } | null =
        await prisma.category.findUnique({
          where: { id: currentId },
          select: { parentId: true },
        });

      if (!parent) break;
      currentId = parent.parentId;
      if (currentId) depth += 1;
    }

    return depth;
  }

  async wouldCreateCycle(categoryId: string, parentId: string) {
    let currentId: string | null = parentId;

    while (currentId) {
      if (currentId === categoryId) return true;

      const parent: { parentId: string | null } | null =
        await prisma.category.findUnique({
          where: { id: currentId },
          select: { parentId: true },
        });

      currentId = parent?.parentId ?? null;
    }

    return false;
  }
  async getSubtreeHeight(categoryId: string) {
    let maxDepth = 0;
    let currentLevel = [categoryId];

    while (currentLevel.length > 0) {
      const children = await prisma.category.findMany({
        where: {
          parentId: { in: currentLevel },
        },
        select: {
          id: true,
        },
      });

      if (children.length === 0) break;

      maxDepth += 1;
      currentLevel = children.map((child) => child.id);
    }

    return maxDepth;
  }
}
