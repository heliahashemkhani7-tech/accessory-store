import type { ProductRepository } from "../../domain/repositories/product.repository";
import { ProductNotFoundError } from "../../domain/errors/product.errors";

export class DeleteProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string) {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new ProductNotFoundError(id);
    }

    await this.productRepository.update(id, {
      status: "ARCHIVED",
    });
  }
}