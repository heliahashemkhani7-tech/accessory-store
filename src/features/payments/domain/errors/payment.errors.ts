import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class PaymentNotFoundError extends AppError {
  constructor(paymentId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `پرداخت با شناسه «${paymentId}» یافت نشد.`,
      statusCode: 404,
    });
  }
}

export class OrderNotPayableError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "این سفارش در حال حاضر امکان پرداخت ندارد.",
      statusCode: 409,
    });
  }
}

export class PaymentInventoryUnavailableError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "موجودی رزروشده سفارش با اقلام آن مطابقت ندارد؛ پرداخت قابل نهایی‌سازی نیست.",
      statusCode: 409,
    });
  }
}

export class PaymentAlreadyCompletedError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "این پرداخت قبلاً تکمیل شده است.",
      statusCode: 409,
    });
  }
}

export class PaymentAlreadySuccessfulError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "هزینه این سفارش قبلاً با موفقیت پرداخت شده است.",
      statusCode: 409,
    });
  }
}