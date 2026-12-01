import ImageKit from "imagekit";

import type { MediaFile } from "../../domain/entities/media-file.entity";
import type { MediaFileDetails } from "../../domain/entities/media-file-details.entity";

import type {
  MediaStorageProvider,
  UploadMediaInput,
} from "../../domain/repositories/media-storage.provider";

export class ImageKitStorageProvider implements MediaStorageProvider {
  private client: ImageKit | null = null;

  private getClient(): ImageKit {
    if (this.client) {
      return this.client;
    }

    const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

    if (!publicKey || !privateKey || !urlEndpoint) {
      throw new Error("ImageKit environment variables are not configured.");
    }

    this.client = new ImageKit({
      publicKey,
      privateKey,
      urlEndpoint,
    });

    return this.client;
  }

  async upload(input: UploadMediaInput): Promise<MediaFile> {
    const response = await this.getClient().upload({
      file: input.file,
      fileName: input.fileName,
      folder: input.folder,
      useUniqueFileName: true,
    });

    return {
      fileId: response.fileId,
      name: response.name,
      url: response.url,
      thumbnailUrl: response.thumbnailUrl,
      filePath: response.filePath,
      width: response.width,
      height: response.height,
      size: response.size,
    };
  }

  async getFileDetails(fileId: string): Promise<MediaFileDetails> {
    const response = await this.getClient().getFileDetails(fileId);

    return {
      fileId: response.fileId,
      url: response.url,
      filePath: response.filePath,
      type: response.type,
      mime: response.mime ?? null,
    };
  }

  async delete(fileId: string): Promise<void> {
    await this.getClient().deleteFile(fileId);
  }
}