import type { MediaStorageProvider } from "../../domain/repositories/media-storage.provider";

export class GetMediaFileDetailsUseCase {
  constructor(private readonly storage: MediaStorageProvider) {}

  execute(fileId: string) {
    return this.storage.getFileDetails(fileId);
  }
}