import type { ProductRepository } from "../../domain/repositories/product.repository";
import { ProductNotFoundError } from "../../domain/errors/product.errors";

export class GetProductByIdUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string) {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new ProductNotFoundError(id);
    }

    return product;
  }
}
