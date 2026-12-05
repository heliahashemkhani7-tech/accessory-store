import {
  MediaStorageProvider,
  UploadMediaInput,
} from "../../domain/repositories/media-storage.provider";

export class UploadMediaUseCase {
  constructor(private readonly storage: MediaStorageProvider) {}

  execute(input: UploadMediaInput) {
    return this.storage.upload(input);
  }
}