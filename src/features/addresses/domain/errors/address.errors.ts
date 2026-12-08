import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class AddressNotFoundError extends AppError {
  constructor(addressId: string) {
    super({
      code: ERROR_CODES.NOT_FOUND,
      message: `آدرس با شناسه "${addressId}" پیدا نشد.`,
      statusCode: 404,
    });

    this.name = "AddressNotFoundError";
  }
}
