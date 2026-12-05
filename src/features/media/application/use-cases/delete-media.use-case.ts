import { MediaStorageProvider } from "../../domain/repositories/media-storage.provider";

export class DeleteMediaUseCase {
  constructor(private readonly storage: MediaStorageProvider) {}

  execute(fileId: string) {
    return this.storage.delete(fileId);
  }
}