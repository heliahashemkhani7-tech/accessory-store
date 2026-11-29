import type {
  DiscountRepository,
  UpdateCouponInput,
} from "../../domain/repositories/discount.repository";

export class UpdateCouponUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  execute(id: string, input: UpdateCouponInput) {
    return this.discountRepository.updateCoupon(id, {
      ...input,
      ...(input.code !== undefined && {
        code: input.code.trim().toUpperCase(),
      }),
    });
  }
}