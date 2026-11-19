
import { prisma } from "@/shared/database/prisma";
import type { Prisma } from "@/generated/prisma/client";

import type {
  CreateProductInput,
  ProductFilters,
  ProductRepository,
  UpdateProductInput,
} from "../../domain/repositories/product.repository";

import { toProductEntity } from "../../presentation/mappers/product.mapper";

export class PrismaProductRepository implements ProductRepository {
  async create(data: CreateProductInput) {
    const product = await prisma.product.create({
      data,
    });

    return toProductEntity(product);
  }

  async findById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    return product ? toProductEntity(product) : null;
  }

  async findBySlug(slug: string) {
    const product = await prisma.product.findUnique({
      where: { slug },
    });

    return product ? toProductEntity(product) : null;
  }

  async findMany(filters: ProductFilters) {
    const {
      search,
      categoryId,
      brandId,
      status,
      page = 1,
      limit = 10,
    } = filters;

    const where: Prisma.ProductWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
        ],
      }),
      ...(categoryId && { categoryId }),
      ...(brandId && { brandId }),
      ...(status && { status }),
    };

    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      items: products.map(toProductEntity),
      total,
    };
  }

  async update(id: string, data: UpdateProductInput) {
    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return toProductEntity(product);
  }

  async delete(id: string) {
    await prisma.product.delete({
      where: { id },
    });
  }
}
