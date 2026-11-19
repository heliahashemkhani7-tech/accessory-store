import type { ProductRepository } from "../../domain/repositories/product.repository";

import {
  ProductNotFoundError,
  ProductHasOrderHistoryError,
} from "../../domain/errors/product.errors";

export class DeleteProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string) {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new ProductNotFoundError(id);
    }

    const hasOrderHistory = await this.productRepository.hasOrderHistory(id);

    if (hasOrderHistory) {
      throw new ProductHasOrderHistoryError();
    }

    await this.productRepository.delete(id);
  }
}
