import type { ProductVariantRepository } from "../../domain/repositories/product-variant.repository";
import { VariantProductNotFoundError } from "../../domain/errors/variant.errors";

export class ListProductVariantsUseCase {
  constructor(private readonly repository: ProductVariantRepository) {}

  async execute(productId: string) {
    if (!(await this.repository.productExists(productId))) {
      throw new VariantProductNotFoundError();
    }
    return this.repository.findByProductId(productId);
  }
}