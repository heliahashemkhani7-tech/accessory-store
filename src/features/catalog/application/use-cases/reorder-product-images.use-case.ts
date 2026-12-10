import type { ProductImageRepository } from "../../domain/repositories/product-image.repository";
import { ProductImageNotFoundError } from "../../domain/errors/product-image.errors";

export class ReorderProductImagesUseCase {
  constructor(private readonly repository: ProductImageRepository) {}

  async execute(productId: string, imageId: string, targetImageId: string) {
    const [image, targetImage] = await Promise.all([
      this.repository.findById(imageId),
      this.repository.findById(targetImageId),
    ]);

    if (!image || image.productId !== productId) {
      throw new ProductImageNotFoundError(imageId);
    }

    if (!targetImage || targetImage.productId !== productId) {
      throw new ProductImageNotFoundError(targetImageId);
    }

    await this.repository.reorder(productId, imageId, targetImageId);
  }
}