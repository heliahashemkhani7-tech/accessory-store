import type {
  CreateProductImageInput,
  ProductImageRepository,
} from "../../domain/repositories/product-image.repository";

import {
  ProductImageProductNotFoundError,
  ProductImageInvalidMediaFileError,
  ProductImageAlreadyAttachedError,
} from "../../domain/errors/product-image.errors";

import type { GetMediaFileDetailsUseCase } from "@/features/media/application/use-cases/get-media-file-details.use-case";
import type { VerifyMediaUseCase } from "@/features/media/application/use-cases/verify-media.use-case";

export class AddProductImageUseCase {
  constructor(
    private readonly repository: ProductImageRepository,
    private readonly getMediaFileDetails: GetMediaFileDetailsUseCase,
    private readonly verifyMedia: VerifyMediaUseCase,
  ) {}

  async execute(
    productId: string,
    data: Omit<CreateProductImageInput, "productId">,
  ) {
    const exists = await this.repository.productExists(productId);

    if (!exists) {
      throw new ProductImageProductNotFoundError(productId);
    }

    const mediaFile = await this.getMediaFileDetails.execute(data.fileId);
    const normalizedFilePath = mediaFile.filePath.replace(/^\/+/, "");

    const isValidFile =
      mediaFile.fileId === data.fileId &&
      new URL(mediaFile.url).origin === new URL(data.url).origin &&
      new URL(mediaFile.url).pathname === new URL(data.url).pathname &&
      mediaFile.type === "file" &&
      mediaFile.mime?.startsWith("image/") === true &&
      normalizedFilePath.startsWith("accessory-store/products/");

    if (!isValidFile) {
      throw new ProductImageInvalidMediaFileError();
    }

    const isVerified = await this.verifyMedia.execute(
      data.mediaId,
      data.fileId,
      data.url,
    );

    if (!isVerified) {
      throw new ProductImageInvalidMediaFileError();
    }

    const existingImage = await this.repository.findByFileId(data.fileId);

    if (existingImage) {
      if (existingImage.productId !== productId) {
        throw new ProductImageAlreadyAttachedError();
      }

      return existingImage;
    }

    return this.repository.create({
      ...data,
      productId,
    });
  }
}
