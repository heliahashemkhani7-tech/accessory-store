import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type { CreateDiscountInput } from "../../domain/repositories/discount.repository";

export function validateDiscountInput(data: CreateDiscountInput): void {
  const invalid = (message: string): never => {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message,
      statusCode: 400,
    });
  };

  if (!data.name.trim()) {
    invalid("نام تخفیف الزامی است.");
  }

  if (!Number.isFinite(data.value) || data.value <= 0) {
    invalid("مقدار تخفیف باید بیشتر از صفر باشد.");
  }

  if (data.type === "PERCENTAGE" && data.value > 100) {
    invalid("درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد.");
  }

  if (
    data.minOrderAmount != null &&
    (!Number.isFinite(data.minOrderAmount) || data.minOrderAmount < 0)
  ) {
    invalid("حداقل مبلغ سفارش نمی‌تواند منفی باشد.");
  }

  if (
    data.maxDiscountAmount != null &&
    (!Number.isFinite(data.maxDiscountAmount) || data.maxDiscountAmount < 0)
  ) {
    invalid("سقف مبلغ تخفیف نمی‌تواند منفی باشد.");
  }

  if (data.usageLimit != null && (!Number.isInteger(data.usageLimit) || data.usageLimit <= 0)) {
    invalid("محدودیت کل استفاده باید یک عدد صحیح بزرگ‌تر از صفر باشد.");
  }

  if (data.perUserLimit != null && (!Number.isInteger(data.perUserLimit) || data.perUserLimit <= 0)) {
    invalid("محدودیت استفاده هر کاربر باید یک عدد صحیح بزرگ‌تر از صفر باشد.");
  }

  if (
    !(data.startsAt instanceof Date) ||
    !(data.endsAt instanceof Date) ||
    Number.isNaN(data.startsAt.getTime()) ||
    Number.isNaN(data.endsAt.getTime()) ||
    data.endsAt <= data.startsAt
  ) {
    invalid("تاریخ پایان تخفیف باید بعد از تاریخ شروع آن باشد.");
  }
}