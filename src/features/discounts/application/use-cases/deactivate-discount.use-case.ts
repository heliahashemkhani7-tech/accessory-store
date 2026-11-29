import type { DiscountRepository } from "../../domain/repositories/discount.repository";

export class DeactivateDiscountUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  execute(id: string) {
    return this.discountRepository.deactivateDiscount(id);
  }
}