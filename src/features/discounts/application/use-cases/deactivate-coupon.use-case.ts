import type { DiscountRepository } from "../../domain/repositories/discount.repository";

export class DeactivateCouponUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  execute(id: string) {
    return this.discountRepository.deactivateCoupon(id);
  }
}