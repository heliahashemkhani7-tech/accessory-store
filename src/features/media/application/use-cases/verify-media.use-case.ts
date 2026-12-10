import type { MediaRepository } from "../../domain/repositories/media.repository";

export class VerifyMediaUseCase {
  constructor(private readonly repository: MediaRepository) {}

  async executeByUrl(mediaId: string, url: string) {
    const media = await this.repository.findByUrl(url);

    return Boolean(media && media.id === mediaId && media.url === url);
  }

  async execute(mediaId: string, storageKey: string, url: string) {
    const media = await this.repository.findByStorageKey(storageKey);

    return Boolean(
      media &&
      media.id === mediaId &&
      media.storageKey === storageKey &&
      media.url === url
    );
  }
}