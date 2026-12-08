import { prisma } from "@/shared/database/prisma";
import type {
  CreateMediaInput,
  MediaRepository,
} from "../../domain/repositories/media.repository";

export class PrismaMediaRepository implements MediaRepository {
  async create(input: CreateMediaInput) {
    return prisma.media.create({
      data: {
        uploadedById: input.uploadedById,
        fileName: input.fileName,
        storageKey: input.storageKey,
        url: input.url,
        mimeType: input.mimeType,
        size: input.size,
        alt: input.alt ?? null,
      },
    });
  }

  async findByStorageKey(storageKey: string) {
    return prisma.media.findUnique({
      where: { storageKey },
    });
  }

  async findByUrl(url: string) {
    return prisma.media.findFirst({
      where: { url },
    });
  }

  async isInUse(storageKey: string, url: string) {
    const [productImage, banner] = await Promise.all([
      prisma.productImage.findFirst({
        where: { fileId: storageKey },
        select: { id: true },
      }),
      prisma.banner.findFirst({
        where: { image: url },
        select: { id: true },
      }),
    ]);

    return Boolean(productImage || banner);
  }

  async deleteByStorageKey(storageKey: string) {
    return prisma.media.delete({
      where: { storageKey },
    });
  }
}
