import { prisma } from "@/shared/database/prisma";

import type {
  CreateProductImageInput,
  ProductImageRepository,
  UpdateProductImageInput,
} from "../../domain/repositories/product-image.repository";

import { toProductImageEntity } from "../../presentation/mappers/product-image.mapper";
import { ProductImageAlreadyAttachedError } from "../../domain/errors/product-image.errors";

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

  async findByFileId(fileId: string) {
    const image = await prisma.productImage.findUnique({
      where: { fileId },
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
    try {
      return await prisma.$transaction(async (transaction) => {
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
    } catch (error) {
      const isUniqueConstraintError =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002";

      if (!isUniqueConstraintError) {
        throw error;
      }

      const existingImage = await this.findByFileId(data.fileId);

      if (!existingImage) {
        throw error;
      }

      if (existingImage.productId !== data.productId) {
        throw new ProductImageAlreadyAttachedError();
      }

      return existingImage;
    }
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

  async reorder(productId: string, imageId: string, targetImageId: string) {
    if (imageId === targetImageId) return;

    await prisma.$transaction(async (transaction) => {
      const images = await transaction.productImage.findMany({
        where: { productId },
        orderBy: [
          { sortOrder: "asc" },
          { createdAt: "asc" },
          { id: "asc" },
        ],
        select: {
          id: true,
          sortOrder: true,
        },
      });

      const fromIndex = images.findIndex((image) => image.id === imageId);
      const toIndex = images.findIndex((image) => image.id === targetImageId);

      if (fromIndex === -1 || toIndex === -1) {
        throw new Error("Product image not found.");
      }

      const reordered = [...images];
      const [movedImage] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, movedImage);

      const maxSortOrder = Math.max(0, ...images.map((image) => image.sortOrder));
      const temporaryOffset = maxSortOrder + images.length + 1;

      for (let index = 0; index < reordered.length; index++) {
        await transaction.productImage.update({
          where: { id: reordered[index].id },
          data: { sortOrder: temporaryOffset + index },
        });
      }

      for (let index = 0; index < reordered.length; index++) {
        await transaction.productImage.update({
          where: { id: reordered[index].id },
          data: { sortOrder: index },
        });
      }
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