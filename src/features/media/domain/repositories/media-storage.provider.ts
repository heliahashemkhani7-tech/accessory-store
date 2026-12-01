import type { MediaFile } from "../entities/media-file.entity";
import type { MediaFileDetails } from "../entities/media-file-details.entity";

export interface UploadMediaInput {
  file: Buffer;
  fileName: string;
  folder: string;
}

export interface MediaStorageProvider {
  upload(input: UploadMediaInput): Promise<MediaFile>;
  getFileDetails(fileId: string): Promise<MediaFileDetails>;
  delete(fileId: string): Promise<void>;
}