import type {
  ProductImageRepository,
  UpdateProductImageInput,
} from "../../domain/repositories/product-image.repository";

import {
  ProductImageNotFoundError,
  ProductImagePrimaryRequiredError,
} from "../../domain/errors/product-image.errors";

export class UpdateProductImageUseCase {
  constructor(private readonly repository: ProductImageRepository) {}

  async execute(
    productId: string,
    imageId: string,
    data: UpdateProductImageInput,
  ) {
    const image = await this.repository.findById(imageId);

    if (!image || image.productId !== productId) {
      throw new ProductImageNotFoundError(imageId);
    }

    if (data.isPrimary === false && image.isPrimary) {
      const images = await this.repository.findByProductId(productId);

      if (images.length <= 1) {
        throw new ProductImagePrimaryRequiredError();
      }
    }

    return this.repository.update(imageId, data);
  }
}