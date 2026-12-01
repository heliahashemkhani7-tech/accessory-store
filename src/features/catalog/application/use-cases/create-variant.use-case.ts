import type {
  CreateVariantInput,
  ProductVariantRepository,
} from "../../domain/repositories/product-variant.repository";

import {
  InvalidVariantAttributesError,
  VariantProductNotFoundError,
  VariantSkuConflictError,
} from "../../domain/errors/variant.errors";

export class CreateVariantUseCase {
  constructor(private readonly repository: ProductVariantRepository) {}

  async execute(input: CreateVariantInput) {
    if (!(await this.repository.productExists(input.productId))) {
      throw new VariantProductNotFoundError();
    }

    if (await this.repository.skuExists(input.sku)) {
      throw new VariantSkuConflictError(input.sku);
    }

    if (
      !(await this.repository.attributeValuesAreValid(
        input.productId,
        input.attributeValueIds,
      ))
    ) {
      throw new InvalidVariantAttributesError();
    }

    return this.repository.create(input);
  }
}
