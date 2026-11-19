import type {
  ProductRepository,
  UpdateProductInput,
} from "../../domain/repositories/product.repository";

import { ProductNotFoundError } from "../../domain/errors/product.errors";

export class UpdateProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string, input: UpdateProductInput) {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new ProductNotFoundError(id);
    }

    return this.productRepository.update(id, input);
  }
}
