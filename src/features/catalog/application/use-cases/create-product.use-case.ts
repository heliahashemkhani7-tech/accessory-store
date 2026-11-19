import type {
  CreateProductInput,
  ProductRepository,
} from "../../domain/repositories/product.repository";

import {
  ProductBrandNotFoundError,
  ProductCategoryNotFoundError,
  ProductSlugConflictError,
} from "../../domain/errors/product.errors";

export class CreateProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(input: CreateProductInput) {
    const categoryExists = await this.productRepository.categoryExists(
      input.categoryId,
    );

    if (!categoryExists) {
      throw new ProductCategoryNotFoundError();
    }

    if (input.brandId) {
      const brandExists = await this.productRepository.brandExists(
        input.brandId,
      );

      if (!brandExists) {
        throw new ProductBrandNotFoundError();
      }
    }

    const slugExists = await this.productRepository.slugExists(input.slug);

    if (slugExists) {
      throw new ProductSlugConflictError(input.slug);
    }

    return this.productRepository.create(input);
  }
}
