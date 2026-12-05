import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class InventoryNotFoundError extends AppError {
  constructor(variantId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Inventory for variant "${variantId}" was not found.`,
      statusCode: 404,
    });
    this.name = "InventoryNotFoundError";
  }
}

export class InventoryVariantNotFoundError extends AppError {
  constructor(variantId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Product variant "${variantId}" was not found.`,
      statusCode: 404,
    });
    this.name = "InventoryVariantNotFoundError";
  }
}

export class InsufficientStockError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "Available stock is insufficient for this operation.",
      statusCode: 409,
    });
    this.name = "InsufficientStockError";
  }
}

export class InsufficientReservedStockError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "Reserved stock is insufficient for this operation.",
      statusCode: 409,
    });
    this.name = "InsufficientReservedStockError";
  }
}

export class InvalidInventoryQuantityError extends AppError {
  constructor(message = "Inventory quantity must be a positive integer.") {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message,
      statusCode: 400,
    });
    this.name = "InvalidInventoryQuantityError";
  }
}

export class InvalidInventoryAdjustmentError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "New stock quantity cannot be lower than reserved quantity.",
      statusCode: 409,
    });
    this.name = "InvalidInventoryAdjustmentError";
  }
}