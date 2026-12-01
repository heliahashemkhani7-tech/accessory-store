import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class ProductNotFoundError extends AppError {
  constructor(identifier: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Product "${identifier}" was not found.`,
      statusCode: 404,
    });

    this.name = "ProductNotFoundError";
  }
}

export class ProductSlugConflictError extends AppError {
  constructor(slug: string) {
    super({
      code: ERROR_CODES.CONFLICT,
      message: `Slug "${slug}" is already in use.`,
      statusCode: 409,
    });

    this.name = "ProductSlugConflictError";
  }
}

export class ProductCategoryNotFoundError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: "دسته‌بندی انتخاب‌شده پیدا نشد.",
      statusCode: 404,
    });

    this.name = "ProductCategoryNotFoundError";
  }
}

export class ProductBrandNotFoundError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: "برند انتخاب‌شده پیدا نشد.",
      statusCode: 404,
    });

    this.name = "ProductBrandNotFoundError";
  }
}

export class ProductCategoryUnavailableError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "دسته‌بندی انتخاب‌شده غیرفعال است یا یکی از دسته‌بندی‌های والد آن غیرفعال شده است.",
      statusCode: 400,
    });

    this.name = "ProductCategoryUnavailableError";
  }
}

export class ProductBrandUnavailableError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "برند انتخاب‌شده غیرفعال است یا به این دسته‌بندی تعلق ندارد.",
      statusCode: 400,
    });

    this.name = "ProductBrandUnavailableError";
  }
}

export class ProductHasOrderHistoryError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "محصول دارای سابقه سفارش است و امکان حذف آن وجود ندارد.",
      statusCode: 409,
    });

    this.name = "ProductHasOrderHistoryError";
  }
}