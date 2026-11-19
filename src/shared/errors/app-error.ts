import type { ErrorCode } from "./error-codes";

type AppErrorOptions = {
  code: ErrorCode;
  message: string;
  statusCode: number;
};

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;

  constructor({ code, message, statusCode }: AppErrorOptions) {
    super(message);

    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
