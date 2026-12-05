import type {
  DiscountRepository,
  CreateCouponInput,
} from "../../domain/repositories/discount.repository";

export class CreateCouponUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  execute(input: CreateCouponInput) {
    return this.discountRepository.createCoupon({
      ...input,
      code: input.code.trim().toUpperCase(),
    });
  }
}