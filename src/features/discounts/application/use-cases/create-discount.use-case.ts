import type {
  DiscountRepository,
  CreateDiscountInput,
} from "../../domain/repositories/discount.repository";
import { validateDiscountInput } from "../services/validate-discount-input";

export class CreateDiscountUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  execute(input: CreateDiscountInput) {
    validateDiscountInput(input);
    return this.discountRepository.createDiscount(input);
  }
}