import type { DiscountRepository } from "../../domain/repositories/discount.repository";

export class GetDiscountByIdUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  execute(id: string) {
    return this.discountRepository.findDiscountById(id);
  }
}