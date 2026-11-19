import type { ProductVariantRepository } from "../../domain/repositories/product-variant.repository";
import { VariantNotFoundError } from "../../domain/errors/variant.errors";

export class DeleteVariantUseCase {
  constructor(private readonly repository: ProductVariantRepository) {}

  async execute(id: string) {
    const variant = await this.repository.findById(id);
    if (!variant) throw new VariantNotFoundError(id);
    if (!variant.isActive) return;
    await this.repository.deactivate(id);
  }
}