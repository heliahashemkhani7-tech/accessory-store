import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class WishlistProductNotFoundError extends AppError {
  constructor(productId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Product "${productId}" was not found.`,
      statusCode: 404,
    });
    this.name = "WishlistProductNotFoundError";
  }
}

export class WishlistProductUnavailableError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "This product is not available.",
      statusCode: 409,
    });
    this.name = "WishlistProductUnavailableError";
  }
}

export class WishlistItemNotFoundError extends AppError {
  constructor(itemId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `Wishlist item "${itemId}" was not found.`,
      statusCode: 404,
    });
    this.name = "WishlistItemNotFoundError";
  }
}