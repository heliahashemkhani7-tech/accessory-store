import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class VariantNotFoundError extends AppError {
  constructor(id: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `تنوع محصول پیدا نشد.`,
      statusCode: 404,
    });
    this.name = "VariantNotFoundError";
  }
}

export class VariantProductNotFoundError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: "محصول موردنظر پیدا نشد.",
      statusCode: 404,
    });
    this.name = "VariantProductNotFoundError";
  }
}

export class VariantSkuConflictError extends AppError {
  constructor(sku: string) {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "این کد SKU قبلاً استفاده شده است.",
      statusCode: 409,
    });
    this.name = "VariantSkuConflictError";
  }
}

export class InvalidVariantAttributesError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "ویژگی‌های انتخاب‌شده معتبر نیستند یا چند مقدار از یک ویژگی انتخاب شده است.",
      statusCode: 400,
    });
    this.name = "InvalidVariantAttributesError";
  }
}

export class VariantPricingError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "قیمت قبل از تخفیف نمی‌تواند کمتر از قیمت فروش باشد.",
      statusCode: 400,
    });
    this.name = "VariantPricingError";
  }
}
