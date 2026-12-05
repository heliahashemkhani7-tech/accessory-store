import type { ProductImageRepository } from "../../domain/repositories/product-image.repository";
import { ProductImageProductNotFoundError } from "../../domain/errors/product-image.errors";

export class ListProductImagesUseCase {
  constructor(private readonly repository: ProductImageRepository) {}

  async execute(productId: string) {
    const exists = await this.repository.productExists(productId);

    if (!exists) {
      throw new ProductImageProductNotFoundError(productId);
    }

    return this.repository.findByProductId(productId);
  }
}