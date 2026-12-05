import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class CartItemNotFoundError extends AppError {
  constructor(itemId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Cart item "${itemId}" was not found.`,
      statusCode: 404,
    });
    this.name = "CartItemNotFoundError";
  }
}

export class CartVariantNotFoundError extends AppError {
  constructor(variantId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Product variant "${variantId}" was not found.`,
      statusCode: 404,
    });
    this.name = "CartVariantNotFoundError";
  }
}

export class CartVariantUnavailableError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "This product variant is not available for purchase.",
      statusCode: 409,
    });
    this.name = "CartVariantUnavailableError";
  }
}

export class InvalidCartQuantityError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Cart quantity must be a positive integer.",
      statusCode: 400,
    });
    this.name = "InvalidCartQuantityError";
  }
}

export class InsufficientCartStockError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "Requested quantity exceeds available stock.",
      statusCode: 409,
    });
    this.name = "InsufficientCartStockError";
  }
}
