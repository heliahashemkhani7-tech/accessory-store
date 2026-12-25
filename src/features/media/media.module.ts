import { DeleteMediaUseCase } from "./application/use-cases/delete-media.use-case";
import { GetMediaFileDetailsUseCase } from "./application/use-cases/get-media-file-details.use-case";
import { UploadMediaUseCase } from "./application/use-cases/upload-media.use-case";
import { VerifyMediaUseCase } from "./application/use-cases/verify-media.use-case";
import { ImageKitStorageProvider } from "./infrastructure/providers/imagekit-storage.provider";
import { PrismaMediaRepository } from "./infrastructure/repositories/prisma-media.repository";

const mediaStorageProvider = new ImageKitStorageProvider();
const mediaRepository = new PrismaMediaRepository();
const deleteMediaUseCase = new DeleteMediaUseCase(
  mediaStorageProvider,
  mediaRepository,
);

export const mediaModule = {
  upload: new UploadMediaUseCase(mediaStorageProvider, mediaRepository),
  list: (search?: string) => mediaRepository.list(search),
  verify: new VerifyMediaUseCase(mediaRepository),
  getFileDetails: new GetMediaFileDetailsUseCase(mediaStorageProvider),
  delete: deleteMediaUseCase,
  deleteByUrl: (url: string) => deleteMediaUseCase.executeByUrl(url),
};
