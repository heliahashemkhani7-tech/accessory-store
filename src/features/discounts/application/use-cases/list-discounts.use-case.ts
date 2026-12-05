import type {
  DiscountRepository,
  DiscountFilters,
} from "../../domain/repositories/discount.repository";

export class ListDiscountsUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  execute(filters: DiscountFilters) {
    return this.discountRepository.findDiscounts(filters);
  }
}