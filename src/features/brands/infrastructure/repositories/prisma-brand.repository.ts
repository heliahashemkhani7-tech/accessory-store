import { prisma } from "@/shared/database/prisma";
import type {
  BrandRepository,
  CreateBrandInput,
  UpdateBrandInput,
} from "../../domain/repositories/brand.repository";
import type { BrandEntity } from "../../domain/entities/brand.entity";

type BrandWithCategories = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  mediaId: string | null;
  website: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  categories: { categoryId: string }[];
};

function toEntity(brand: BrandWithCategories): BrandEntity {
  return {
    id: brand.id,
    name: brand.name,
    slug: brand.slug,
    description: brand.description,
    logo: brand.logo,
    mediaId: brand.mediaId,
    website: brand.website,
    isActive: brand.isActive,
    categoryIds: brand.categories.map((item) => item.categoryId),
    createdAt: brand.createdAt,
    updatedAt: brand.updatedAt,
  };
}

const brandInclude = {
  categories: {
    select: {
      categoryId: true,
    },
  },
};

export class PrismaBrandRepository implements BrandRepository {
  async findMany(includeInactive = false) {
    const brands = await prisma.brand.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: brandInclude,
      orderBy: { name: "asc" },
    });

    return brands.map(toEntity);
  }

  async findById(id: string) {
    const brand = await prisma.brand.findUnique({
      where: { id },
      include: brandInclude,
    });

    return brand ? toEntity(brand) : null;
  }

  async create(input: CreateBrandInput) {
    const brand = await prisma.$transaction(async (tx) => {
      const created = await tx.brand.create({
        data: {
          name: input.name,
          slug: input.slug,
          description: input.description ?? null,
          logo: input.logo ?? null,
          mediaId: input.mediaId ?? null,
          website: input.website ?? null,
          isActive: input.isActive ?? true,
        },
      });

      if (input.categoryIds?.length) {
        await tx.brandCategory.createMany({
          data: input.categoryIds.map((categoryId) => ({
            brandId: created.id,
            categoryId,
          })),
        });
      }

      return tx.brand.findUniqueOrThrow({
        where: { id: created.id },
        include: brandInclude,
      });
    });

    return toEntity(brand);
  }

  async update(id: string, input: UpdateBrandInput) {
    const brand = await prisma.$transaction(async (tx) => {
      await tx.brand.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.logo !== undefined ? { logo: input.logo } : {}),
          ...(input.mediaId !== undefined ? { mediaId: input.mediaId } : {}),
          ...(input.website !== undefined ? { website: input.website } : {}),
          ...(input.isActive !== undefined
            ? { isActive: input.isActive }
            : {}),
        },
      });

      if (input.categoryIds !== undefined) {
        await tx.brandCategory.deleteMany({
          where: { brandId: id },
        });

        if (input.categoryIds.length) {
          await tx.brandCategory.createMany({
            data: input.categoryIds.map((categoryId) => ({
              brandId: id,
              categoryId,
            })),
          });
        }
      }

      return tx.brand.findUniqueOrThrow({
        where: { id },
        include: brandInclude,
      });
    });

    return toEntity(brand);
  }

  async deactivate(id: string) {
    const brand = await prisma.brand.update({
      where: { id },
      data: { isActive: false },
      include: brandInclude,
    });

    return toEntity(brand);
  }

  async slugExists(slug: string, excludeId?: string) {
    const brand = await prisma.brand.findFirst({
      where: {
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });

    return Boolean(brand);
  }

  async categoriesExist(categoryIds: string[]) {
    if (!categoryIds.length) return true;

    const count = await prisma.category.count({
      where: { id: { in: categoryIds } },
    });

    return count === categoryIds.length;
  }
}
