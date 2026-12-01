import type { ProductImageRepository } from "../../domain/repositories/product-image.repository";
import type { DeleteMediaUseCase } from "@/features/media/application/use-cases/delete-media.use-case";

import { ProductImageNotFoundError } from "../../domain/errors/product-image.errors";

export class DeleteProductImageUseCase {
  constructor(
    private readonly repository: ProductImageRepository,
    private readonly deleteMedia: DeleteMediaUseCase,
  ) {}

  async execute(productId: string, imageId: string) {
    const image = await this.repository.findById(imageId);

    if (!image || image.productId !== productId) {
      throw new ProductImageNotFoundError(imageId);
    }

    if (image.fileId) {
      await this.deleteMedia.execute(image.fileId);
    }

    await this.repository.delete(imageId);
  }
}