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
