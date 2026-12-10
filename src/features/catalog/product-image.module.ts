import { mediaModule } from "@/features/media/media.module";

import { AddProductImageUseCase } from "./application/use-cases/add-product-image.use-case";
import { DeleteProductImageUseCase } from "./application/use-cases/delete-product-image.use-case";
import { ListProductImagesUseCase } from "./application/use-cases/list-product-images.use-case";
import { UpdateProductImageUseCase } from "./application/use-cases/update-product-image.use-case";
import { ReorderProductImagesUseCase } from "./application/use-cases/reorder-product-images.use-case";

import { PrismaProductImageRepository } from "./infrastructure/repositories/prisma-product-image.repository";

const productImageRepository = new PrismaProductImageRepository();

export const productImageModule = {
  list: new ListProductImagesUseCase(productImageRepository),
  add: new AddProductImageUseCase(
    productImageRepository,
    mediaModule.getFileDetails,
    mediaModule.verify,
  ),
  update: new UpdateProductImageUseCase(productImageRepository),
  reorder: new ReorderProductImagesUseCase(productImageRepository),
  delete: new DeleteProductImageUseCase(
    productImageRepository,
    mediaModule.delete,
  ),
};