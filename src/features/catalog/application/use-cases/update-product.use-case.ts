import type {
  ProductRepository,
  UpdateProductInput,
} from "../../domain/repositories/product.repository";

import {
  ProductNotFoundError,
  ProductBrandNotFoundError,
  ProductCategoryNotFoundError,
  ProductSlugConflictError,
} from "../../domain/errors/product.errors";

export class UpdateProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string, input: UpdateProductInput) {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new ProductNotFoundError(id);
    }

    if (input.categoryId) {
      const categoryExists = await this.productRepository.categoryExists(
        input.categoryId,
      );

      if (!categoryExists) {
        throw new ProductCategoryNotFoundError();
      }
    }

    if (input.brandId) {
      const brandExists = await this.productRepository.brandExists(
        input.brandId,
      );

      if (!brandExists) {
        throw new ProductBrandNotFoundError();
      }
    }

    if (input.slug) {
      const slugExists = await this.productRepository.slugExists(
        input.slug,
        id,
      );

      if (slugExists) {
        throw new ProductSlugConflictError(input.slug);
      }
    }

    return this.productRepository.update(id, input);
  }
}
