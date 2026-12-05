import type { ProductVariantRepository } from "../../domain/repositories/product-variant.repository";
import { VariantNotFoundError } from "../../domain/errors/variant.errors";

export class GetVariantByIdUseCase {
  constructor(private readonly repository: ProductVariantRepository) {}

  async execute(id: string) {
    const variant = await this.repository.findById(id);
    if (!variant) throw new VariantNotFoundError(id);
    return variant;
  }
}