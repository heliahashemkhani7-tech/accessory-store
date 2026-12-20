import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class WishlistProductNotFoundError extends AppError {
  constructor(productId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `محصول با شناسه «${productId}» پیدا نشد.` ,
      statusCode: 404,
    });
    this.name = "WishlistProductNotFoundError";
  }
}

export class WishlistProductUnavailableError extends AppError {
  constructor() {
    super({
      code: ERROR_CODES.CONFLICT,
      message: "این محصول در حال حاضر در دسترس نیست.",
      statusCode: 409,
    });
    this.name = "WishlistProductUnavailableError";
  }
}

export class WishlistItemNotFoundError extends AppError {
  constructor(itemId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `مورد علاقه‌مندی با شناسه «${itemId}» پیدا نشد.` ,
      statusCode: 404,
    });
    this.name = "WishlistItemNotFoundError";
  }
}