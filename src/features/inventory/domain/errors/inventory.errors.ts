import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class InventoryNotFoundError extends AppError {
  constructor(variantId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: "رکورد موجودی برای این تنوع محصول یافت نشد.",
      statusCode: 404,
    });
    this.name = "InventoryNotFoundError";
  }
}

export class InventoryVariantNotFoundError extends AppError {
  constructor(variantId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: "تنوع محصول موردنظر یافت نشد.",
      statusCode: 404,
    });
    this.name = "InventoryVariantNotFoundError";
  }
}

export class InsufficientStockError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "موجودی قابل استفاده برای این عملیات کافی نیست.",
      statusCode: 409,
    });
    this.name = "InsufficientStockError";
  }
}

export class InsufficientReservedStockError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "موجودی رزروشده برای این عملیات کافی نیست.",
      statusCode: 409,
    });
    this.name = "InsufficientReservedStockError";
  }
}

export class InvalidInventoryQuantityError extends AppError {
  constructor(message = "مقدار موجودی باید یک عدد صحیح مثبت باشد.") {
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
      message: "موجودی جدید نمی‌تواند کمتر از مقدار رزروشده باشد.",
      statusCode: 409,
    });
    this.name = "InvalidInventoryAdjustmentError";
  }
}