import type {
  ProductVariantRepository,
  UpdateVariantInput,
} from "../../domain/repositories/product-variant.repository";

import {
  InvalidVariantAttributesError,
  VariantNotFoundError,
  VariantPricingError,
  VariantSkuConflictError,
} from "../../domain/errors/variant.errors";

export class UpdateVariantUseCase {
  constructor(private readonly repository: ProductVariantRepository) {}

  async execute(id: string, input: UpdateVariantInput) {
    const variant = await this.repository.findById(id);

    if (!variant) {
      throw new VariantNotFoundError(id);
    }

    if (input.sku && await this.repository.skuExists(input.sku, id)) {
      throw new VariantSkuConflictError(input.sku);
    }

    if (
      input.attributeValueIds !== undefined &&
      !(await this.repository.attributeValuesAreValid(input.attributeValueIds))
    ) {
      throw new InvalidVariantAttributesError();
    }

    const finalPrice = input.price ?? variant.price;
    const finalCompareAtPrice =
      input.compareAtPrice === undefined
        ? variant.compareAtPrice
        : input.compareAtPrice;

    if (
      finalCompareAtPrice !== null &&
      finalCompareAtPrice < finalPrice
    ) {
      throw new VariantPricingError();
    }

    return this.repository.update(id, input);
  }
}