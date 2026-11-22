import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class OrderNotFoundError extends AppError {
  constructor(orderId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Order "${orderId}" was not found.`,
      statusCode: 404,
    });
  }
}

export class EmptyCartError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Cannot create an order from an empty cart.",
      statusCode: 400,
    });
  }
}

export class OrderStockUnavailableError extends AppError {
  constructor(productName: string) {
    super({
      code: ERROR_CODES.CONFLICT,
      message: `Insufficient stock for "${productName}".`,
      statusCode: 409,
    });
  }
}

export class InvalidOrderStatusError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "This order status transition is not allowed.",
      statusCode: 409,
    });
  }
}

export class OrderCancellationNotAllowedError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "This order cannot be cancelled.",
      statusCode: 409,
    });
  }
}