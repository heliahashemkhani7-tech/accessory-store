import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class OrderNotFoundError extends AppError {
  constructor(orderId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `سفارش با شناسه «${orderId}» یافت نشد.`,
      statusCode: 404,
    });
  }
}

export class EmptyCartError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "امکان ثبت سفارش با سبد خرید خالی وجود ندارد.",
      statusCode: 400,
    });
  }
}

export class OrderStockUnavailableError extends AppError {
  constructor(productName: string) {
    super({
      code: ERROR_CODES.CONFLICT,
      message: `موجودی محصول «${productName}» برای ثبت سفارش کافی نیست.`,
      statusCode: 409,
    });
  }
}

export class InvalidOrderStatusError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "تغییر وضعیت سفارش مجاز نیست.",
      statusCode: 409,
    });
  }
}

export class OrderCancellationNotAllowedError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "این سفارش در مرحله فعلی قابل لغو نیست.",
      statusCode: 409,
    });
  }
}