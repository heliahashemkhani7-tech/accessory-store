import { DeleteMediaUseCase } from "./application/use-cases/delete-media.use-case";
import { GetMediaFileDetailsUseCase } from "./application/use-cases/get-media-file-details.use-case";
import { UploadMediaUseCase } from "./application/use-cases/upload-media.use-case";
import { ImageKitStorageProvider } from "./infrastructure/providers/imagekit-storage.provider";

const mediaStorageProvider = new ImageKitStorageProvider();

export const mediaModule = {
  upload: new UploadMediaUseCase(mediaStorageProvider),
  getFileDetails: new GetMediaFileDetailsUseCase(mediaStorageProvider),
  delete: new DeleteMediaUseCase(mediaStorageProvider),
};