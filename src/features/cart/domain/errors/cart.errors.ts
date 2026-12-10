import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class CartItemNotFoundError extends AppError {
  constructor(itemId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `آیتم سبد خرید با شناسه "${itemId}" پیدا نشد.`,
      statusCode: 404,
    });
    this.name = "CartItemNotFoundError";
  }
}

export class CartVariantNotFoundError extends AppError {
  constructor(variantId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `تنوع محصول با شناسه "${variantId}" پیدا نشد.`,
      statusCode: 404,
    });
    this.name = "CartVariantNotFoundError";
  }
}

export class CartVariantUnavailableError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "این تنوع محصول در حال حاضر قابل خرید نیست.",
      statusCode: 409,
    });
    this.name = "CartVariantUnavailableError";
  }
}

export class InvalidCartQuantityError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "تعداد محصول باید یک عدد صحیح و بیشتر از صفر باشد.",
      statusCode: 400,
    });
    this.name = "InvalidCartQuantityError";
  }
}

export class InsufficientCartStockError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "تعداد درخواستی بیشتر از موجودی محصول است.",
      statusCode: 409,
    });
    this.name = "InsufficientCartStockError";
  }
}
