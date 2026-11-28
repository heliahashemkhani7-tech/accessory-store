import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class PaymentNotFoundError extends AppError {
  constructor(paymentId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Payment "${paymentId}" was not found.`,
      statusCode: 404,
    });
  }
}

export class OrderNotPayableError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "This order is not eligible for payment.",
      statusCode: 409,
    });
  }
}

export class PaymentAlreadyCompletedError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "This payment has already been completed.",
      statusCode: 409,
    });
  }
}

export class PaymentAlreadySuccessfulError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "This order has already been paid successfully.",
      statusCode: 409,
    });
  }
}