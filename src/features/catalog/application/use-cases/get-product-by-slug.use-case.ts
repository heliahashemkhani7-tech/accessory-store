import type { ProductRepository } from "../../domain/repositories/product.repository";
import { ProductNotFoundError } from "../../domain/errors/product.errors";

export class GetProductBySlugUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(slug: string) {
    const product = await this.productRepository.findBySlug(slug);

    if (!product) {
      throw new ProductNotFoundError(slug);
    }

    return product;
  }
}
