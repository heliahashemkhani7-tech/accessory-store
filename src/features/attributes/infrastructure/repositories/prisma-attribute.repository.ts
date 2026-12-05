import { prisma } from "@/shared/database/prisma";
import type {
  AttributeRepository,
  CreateAttributeInput,
  UpdateAttributeInput,
  CreateAttributeValueInput,
  UpdateAttributeValueInput,
} from "../../domain/repositories/attribute.repository";
import type {
  AttributeEntity,
  AttributeValueEntity,
} from "../../domain/entities/attribute.entity";

const attributeInclude = {
  categories: {
    select: {
      categoryId: true,
      category: {
        select: { isActive: true },
      },
    },
  },
  values: {
    orderBy: { value: "asc" as const },
  },
};

type AttributeRecord = {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  categories: {
    categoryId: string;
    category: { isActive: boolean };
  }[];
  values: AttributeValueEntity[];
};

function toEntity(item: AttributeRecord): AttributeEntity {
  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    categoryIds: item.categories.map((category) => category.categoryId),
    values: item.values,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export class PrismaAttributeRepository implements AttributeRepository {
  async findMany(publicOnly = false) {
    const items = await prisma.attribute.findMany({
      include: attributeInclude,
      orderBy: { name: "asc" },
    });

    const filteredItems = publicOnly
      ? items.filter((item) =>
          item.categories.some((category) => category.category.isActive),
        )
      : items;

    return filteredItems.map((item) => toEntity(item as AttributeRecord));
  }

  async findById(id: string) {
    const item = await prisma.attribute.findUnique({
      where: { id },
      include: attributeInclude,
    });

    return item ? toEntity(item as AttributeRecord) : null;
  }

  async create(input: CreateAttributeInput) {
    const item = await prisma.$transaction(async (tx) => {
      const created = await tx.attribute.create({
        data: { name: input.name, slug: input.slug },
      });

      if (input.categoryIds?.length) {
        await tx.categoryAttribute.createMany({
          data: input.categoryIds.map((categoryId) => ({
            attributeId: created.id,
            categoryId,
          })),
        });
      }

      return tx.attribute.findUniqueOrThrow({
        where: { id: created.id },
        include: attributeInclude,
      });
    });

    return toEntity(item as AttributeRecord);
  }

  async update(id: string, input: UpdateAttributeInput) {
    const item = await prisma.$transaction(async (tx) => {
      await tx.attribute.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
        },
      });

      if (input.categoryIds !== undefined) {
        await tx.categoryAttribute.deleteMany({ where: { attributeId: id } });

        if (input.categoryIds.length) {
          await tx.categoryAttribute.createMany({
            data: input.categoryIds.map((categoryId) => ({
              attributeId: id,
              categoryId,
            })),
          });
        }
      }

      return tx.attribute.findUniqueOrThrow({
        where: { id },
        include: attributeInclude,
      });
    });

    return toEntity(item as AttributeRecord);
  }

  async delete(id: string) {
    await prisma.attribute.delete({ where: { id } });
  }

  async slugExists(slug: string, excludeId?: string) {
    const item = await prisma.attribute.findFirst({
      where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      select: { id: true },
    });
    return Boolean(item);
  }

  async categoriesExist(ids: string[]) {
    if (!ids.length) return true;
    const count = await prisma.category.count({
      where: { id: { in: ids } },
    });
    return count === ids.length;
  }

  async hasUsedValues(attributeId: string) {
    const count = await prisma.productVariantAttribute.count({
      where: { attributeValue: { attributeId } },
    });
    return count > 0;
  }

  async findValues(attributeId: string) {
    return prisma.attributeValue.findMany({
      where: { attributeId },
      orderBy: { value: "asc" },
    });
  }

  async findValue(attributeId: string, valueId: string) {
    return prisma.attributeValue.findFirst({
      where: { id: valueId, attributeId },
    });
  }

  async createValue(attributeId: string, input: CreateAttributeValueInput) {
    return prisma.attributeValue.create({
      data: { attributeId, value: input.value, slug: input.slug },
    });
  }

  async updateValue(
    attributeId: string,
    valueId: string,
    input: UpdateAttributeValueInput,
  ) {
    return prisma.attributeValue.update({
      where: { id: valueId },
      data: {
        ...(input.value !== undefined ? { value: input.value } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
      },
    });
  }

  async deleteValue(attributeId: string, valueId: string) {
    await prisma.attributeValue.delete({
      where: { id: valueId },
    });
  }

  async valueSlugExists(attributeId: string, slug: string, excludeId?: string) {
    const item = await prisma.attributeValue.findFirst({
      where: {
        attributeId,
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    return Boolean(item);
  }

  async valueIsUsed(valueId: string) {
    const count = await prisma.productVariantAttribute.count({
      where: { attributeValueId: valueId },
    });
    return count > 0;
  }
}
