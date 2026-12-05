import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type {
  DiscountRepository,
  UpdateDiscountInput,
  CreateDiscountInput,
} from "../../domain/repositories/discount.repository";
import { validateDiscountInput } from "../services/validate-discount-input";

export class UpdateDiscountUseCase {
  constructor(private readonly discountRepository: DiscountRepository) {}

  async execute(id: string, input: UpdateDiscountInput) {
    const existing = await this.discountRepository.findDiscountById(id);

    if (!existing) {
      throw new AppError({
        code: ERROR_CODES.NOT_FOUND,
        message: "تخفیف موردنظر پیدا نشد.",
        statusCode: 404,
      });
    }

    const updated: CreateDiscountInput = {
      name: input.name ?? existing.name,
      description: input.description === undefined ? existing.description : input.description,
      type: input.type ?? existing.type,
      value: input.value ?? existing.value,
      minOrderAmount: input.minOrderAmount === undefined ? existing.minOrderAmount : input.minOrderAmount,
      maxDiscountAmount: input.maxDiscountAmount === undefined ? existing.maxDiscountAmount : input.maxDiscountAmount,
      usageLimit: input.usageLimit === undefined ? existing.usageLimit : input.usageLimit,
      perUserLimit: input.perUserLimit === undefined ? existing.perUserLimit : input.perUserLimit,
      startsAt: input.startsAt ?? existing.startsAt,
      endsAt: input.endsAt ?? existing.endsAt,
      isActive: input.isActive ?? existing.isActive,
    };

    validateDiscountInput(updated);

    return this.discountRepository.updateDiscount(id, input);
  }
}