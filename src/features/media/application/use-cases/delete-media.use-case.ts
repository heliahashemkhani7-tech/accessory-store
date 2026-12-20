import type { MediaStorageProvider } from "../../domain/repositories/media-storage.provider";
import type { MediaRepository } from "../../domain/repositories/media.repository";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";

export class DeleteMediaUseCase {
  constructor(
    private readonly storage: MediaStorageProvider,
    private readonly repository: MediaRepository,
  ) {}

  async executeByUrl(url: string) {
    const media = await this.repository.findByUrl(url);

    if (!media) {
      return null;
    }

    return this.execute(media.storageKey);
  }

  async execute(fileId: string) {
    const media = await this.repository.findByStorageKey(fileId);

    if (!media) {
      throw new AppError({
        code: ERROR_CODES.NOT_FOUND,
        message: "رسانه موردنظر پیدا نشد.",
        statusCode: 404,
      });
    }

    const isInUse = await this.repository.isInUse(media);

    if (isInUse) {
      throw new AppError({
        code: ERROR_CODES.CONFLICT,
        message: "این رسانه در حال استفاده است و امکان حذف آن وجود ندارد.",
        statusCode: 409,
      });
    }

    // Delete the remote file first; keep the Media record if storage cleanup fails.
    await this.storage.delete(fileId);

    await this.repository.deleteByStorageKey(fileId);

    return media;
  }
}
