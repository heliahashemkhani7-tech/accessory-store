import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class ProductImageNotFoundError extends AppError {
  constructor(id: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `تصویر محصول با شناسه «${id}» پیدا نشد.` ,
      statusCode: 404,
    });

    this.name = "ProductImageNotFoundError";
  }
}

export class ProductImageProductNotFoundError extends AppError {
  constructor(id: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `محصول با شناسه «${id}» پیدا نشد.` ,
      statusCode: 404,
    });

    this.name = "ProductImageProductNotFoundError";
  }
}

export class ProductImageInvalidMediaFileError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "فایل انتخاب‌شده تصویر معتبر محصول نیست.",
      statusCode: 400,
    });

    this.name = "ProductImageInvalidMediaFileError";
  }
}

export class ProductImagePrimaryRequiredError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "هر محصول باید یک تصویر اصلی داشته باشد.",
      statusCode: 400,
    });

    this.name = "ProductImagePrimaryRequiredError";
  }
}
export class ProductImageAlreadyAttachedError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "این فایل رسانه قبلاً به محصول دیگری اختصاص داده شده است.",
      statusCode: 409,
    });

    this.name = "ProductImageAlreadyAttachedError";
  }
}