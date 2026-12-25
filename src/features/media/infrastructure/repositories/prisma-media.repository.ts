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

  async isInUse(media: { id: string; storageKey: string; url: string }) {
    const [
      productImage,
      banner,
      category,
      brand,
      post,
      userAvatar,
      setting,
    ] = await Promise.all([
      prisma.productImage.findFirst({
        where: {
          OR: [
            { mediaId: media.id },
            { fileId: media.storageKey },
          ],
        },
        select: { id: true },
      }),
      prisma.banner.findFirst({
        where: {
          OR: [
            { mediaId: media.id },
            { image: media.url },
          ],
        },
        select: { id: true },
      }),
      prisma.category.findFirst({
        where: {
          OR: [
            { mediaId: media.id },
            { image: media.url },
          ],
        },
        select: { id: true },
      }),
      prisma.brand.findFirst({
        where: {
          OR: [
            { mediaId: media.id },
            { logo: media.url },
          ],
        },
        select: { id: true },
      }),
      prisma.post.findFirst({
        where: {
          OR: [
            { mediaId: media.id },
            { coverImage: media.url },
          ],
        },
        select: { id: true },
      }),
      prisma.user.findFirst({
        where: {
          OR: [
            { avatarMediaId: media.id },
            { image: media.url },
          ],
        },
        select: { id: true },
      }),
      prisma.setting.findFirst({
        where: {
          OR: [
            { mediaId: media.id },
            {
              AND: [
                { key: "store.logo" },
                { value: { equals: media.url } },
              ],
            },
          ],
        },
        select: { id: true },
      }),
    ]);

    return Boolean(
      productImage ||
      banner ||
      category ||
      brand ||
      post ||
      userAvatar ||
      setting,
    );
  }

  async deleteByStorageKey(storageKey: string) {
    return prisma.media.delete({
      where: { storageKey },
    });
  }

  async list(search?: string) {
    return prisma.media.findMany({
      where: search
        ? {
            fileName: {
              contains: search,
              mode: "insensitive",
            },
          }
        : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        uploadedById: true,
        fileName: true,
        storageKey: true,
        url: true,
        mimeType: true,
        size: true,
        alt: true,
        createdAt: true,
      },
    });
  }
}