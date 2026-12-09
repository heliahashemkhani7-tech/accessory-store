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
        message: "Media not found.",
        statusCode: 404,
      });
    }

    const isInUse = await this.repository.isInUse(media);

    if (isInUse) {
      throw new AppError({
        code: ERROR_CODES.CONFLICT,
        message: "This media is currently in use and cannot be deleted.",
        statusCode: 409,
      });
    }

    // حذف رکورد دیتابیس ابتدا انجام می‌شود تا Foreign Keyها
    // از حذف Mediaای که هنوز مصرف‌کننده دارد جلوگیری کنند.
    await this.repository.deleteByStorageKey(fileId);

    try {
      await this.storage.delete(fileId);
    } catch (error) {
      console.error(
        "Media database record was deleted, but ImageKit cleanup failed:",
        { storageKey: fileId, error },
      );

      throw error;
    }

    return media;
  }
}
