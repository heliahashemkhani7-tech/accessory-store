import { prisma } from "@/shared/database/prisma";

import type {
  CreateProductImageInput,
  ProductImageRepository,
  UpdateProductImageInput,
} from "../../domain/repositories/product-image.repository";

import { toProductImageEntity } from "../../presentation/mappers/product-image.mapper";

export class PrismaProductImageRepository implements ProductImageRepository {
  async productExists(productId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    return Boolean(product);
  }

  async findById(id: string) {
    const image = await prisma.productImage.findUnique({
      where: { id },
    });

    return image ? toProductImageEntity(image) : null;
  }

  async findByProductId(productId: string) {
    const images = await prisma.productImage.findMany({
      where: { productId },
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "asc" },
      ],
    });

    return images.map(toProductImageEntity);
  }

  async create(data: CreateProductImageInput) {
    return prisma.$transaction(async (transaction) => {
      const existingPrimary = await transaction.productImage.findFirst({
        where: {
          productId: data.productId,
          isPrimary: true,
        },
        select: { id: true },
      });

      const shouldBePrimary = data.isPrimary ?? !existingPrimary;

      if (shouldBePrimary) {
        await transaction.productImage.updateMany({
          where: { productId: data.productId },
          data: { isPrimary: false },
        });
      }

      const image = await transaction.productImage.create({
        data: {
          ...data,
          isPrimary: shouldBePrimary,
        },
      });

      return toProductImageEntity(image);
    });
  }

  async update(id: string, data: UpdateProductImageInput) {
    return prisma.$transaction(async (transaction) => {
      const existingImage = await transaction.productImage.findUniqueOrThrow({
        where: { id },
        select: {
          productId: true,
          isPrimary: true,
        },
      });

      if (data.isPrimary === true) {
        await transaction.productImage.updateMany({
          where: {
            productId: existingImage.productId,
            NOT: { id },
          },
          data: { isPrimary: false },
        });
      }

      const image = await transaction.productImage.update({
        where: { id },
        data,
      });

      if (data.isPrimary === false && existingImage.isPrimary) {
        const nextImage = await transaction.productImage.findFirst({
          where: {
            productId: existingImage.productId,
            NOT: { id },
          },
          orderBy: [
            { sortOrder: "asc" },
            { createdAt: "asc" },
          ],
          select: { id: true },
        });

        if (nextImage) {
          await transaction.productImage.update({
            where: { id: nextImage.id },
            data: { isPrimary: true },
          });
        }
      }

      return toProductImageEntity(image);
    });
  }

  async delete(id: string) {
    await prisma.$transaction(async (transaction) => {
      const image = await transaction.productImage.findUniqueOrThrow({
        where: { id },
        select: {
          productId: true,
          isPrimary: true,
        },
      });

      await transaction.productImage.delete({
        where: { id },
      });

      if (image.isPrimary) {
        const nextImage = await transaction.productImage.findFirst({
          where: { productId: image.productId },
          orderBy: [
            { sortOrder: "asc" },
            { createdAt: "asc" },
          ],
          select: { id: true },
        });

        if (nextImage) {
          await transaction.productImage.update({
            where: { id: nextImage.id },
            data: { isPrimary: true },
          });
        }
      }
    });
  }
}