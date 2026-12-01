import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class ProductImageNotFoundError extends AppError {
  constructor(id: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Product image "${id}" was not found.`,
      statusCode: 404,
    });

    this.name = "ProductImageNotFoundError";
  }
}

export class ProductImageProductNotFoundError extends AppError {
  constructor(id: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Product "${id}" was not found.`,
      statusCode: 404,
    });

    this.name = "ProductImageProductNotFoundError";
  }
}

export class ProductImageInvalidMediaFileError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "The selected file is not a valid product image.",
      statusCode: 400,
    });

    this.name = "ProductImageInvalidMediaFileError";
  }
}

export class ProductImagePrimaryRequiredError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "A product must have one primary image.",
      statusCode: 400,
    });

    this.name = "ProductImagePrimaryRequiredError";
  }
}