import type {
  MediaStorageProvider,
  UploadMediaInput,
} from "../../domain/repositories/media-storage.provider";
import type { MediaRepository } from "../../domain/repositories/media.repository";

interface UploadMediaCommand extends UploadMediaInput {
  uploadedById: string;
  mimeType: string;
  alt?: string | null;
}

export class UploadMediaUseCase {
  constructor(
    private readonly storage: MediaStorageProvider,
    private readonly repository: MediaRepository,
  ) {}

  async execute(input: UploadMediaCommand) {
    const uploadedFile = await this.storage.upload(input);

    try {
      const mediaRecord = await this.repository.create({
        uploadedById: input.uploadedById,
        fileName: uploadedFile.name,
        storageKey: uploadedFile.fileId,
        url: uploadedFile.url,
        mimeType: input.mimeType,
        size: uploadedFile.size,
        alt: input.alt,
      });

      return {
        ...uploadedFile,
        mediaId: mediaRecord.id,
      };
    } catch (error) {
      try {
        await this.storage.delete(uploadedFile.fileId);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up uploaded media after database error:",
          cleanupError,
        );
      }

      throw error;
    }
  }
}
