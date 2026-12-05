import type {
  DiscountRepository,
  ValidateCouponInput,
} from "../../domain/repositories/discount.repository";

export class ValidateCouponUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  execute(input: ValidateCouponInput) {
    return this.discountRepository.validateCoupon(input);
  }
}