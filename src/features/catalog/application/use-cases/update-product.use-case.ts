import type {
  ProductRepository,
  UpdateProductInput,
} from "../../domain/repositories/product.repository";

import {
  ProductNotFoundError,
  ProductBrandNotFoundError,
  ProductBrandUnavailableError,
  ProductCategoryNotFoundError,
  ProductCategoryUnavailableError,
  ProductSlugConflictError,
} from "../../domain/errors/product.errors";

export class UpdateProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string, input: UpdateProductInput) {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new ProductNotFoundError(id);
    }

    const categoryId = input.categoryId ?? product.categoryId;
    const brandId =
      input.brandId === undefined ? product.brandId : input.brandId;

    if (input.categoryId) {
      const categoryExists =
        await this.productRepository.categoryExists(categoryId);

      if (!categoryExists) {
        throw new ProductCategoryNotFoundError();
      }
    }

    const categoryIsAvailable =
      await this.productRepository.categoryIsAvailable(categoryId);

    if (!categoryIsAvailable) {
      throw new ProductCategoryUnavailableError();
    }

    if (brandId) {
      const brandExists = await this.productRepository.brandExists(brandId);

      if (!brandExists) {
        throw new ProductBrandNotFoundError();
      }

      const brandIsAvailable =
        await this.productRepository.brandIsAvailableForCategory(
          brandId,
          categoryId,
        );

      if (!brandIsAvailable) {
        throw new ProductBrandUnavailableError();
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