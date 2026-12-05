import type { DiscountRepository } from "../../domain/repositories/discount.repository";

export class ListCouponsUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  execute(discountId: string) {
    return this.discountRepository.findCouponsByDiscountId(discountId);
  }
}