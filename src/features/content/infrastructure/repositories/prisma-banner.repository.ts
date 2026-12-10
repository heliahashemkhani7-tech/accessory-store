import { prisma } from "@/shared/database/prisma";
import type {
  BannerRepository,
  CreateBannerInput,
  UpdateBannerInput,
} from "../../domain/repositories/banner.repository";
import type { BannerEntity } from "../../domain/entities/banner.entity";

export class PrismaBannerRepository implements BannerRepository {
  async findMany(includeInactive = false): Promise<BannerEntity[]> {
    const now = new Date();

    return prisma.banner.findMany({
      where: includeInactive
        ? {}
        : {
            isActive: true,
            AND: [
              {
                OR: [{ startsAt: null }, { startsAt: { lte: now } }],
              },
              {
                OR: [{ endsAt: null }, { endsAt: { gte: now } }],
              },
            ],
          },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  }

  async findById(id: string): Promise<BannerEntity | null> {
    return prisma.banner.findUnique({
      where: { id },
    });
  }

  async create(input: CreateBannerInput): Promise<BannerEntity> {
    return prisma.banner.create({
      data: {
        title: input.title ?? null,
        subtitle: input.subtitle ?? null,
        image: input.image,
        mediaId: input.mediaId,
        link: input.link ?? null,
        isActive: input.isActive ?? true,
        sortOrder: input.sortOrder ?? 0,
        startsAt: input.startsAt ?? null,
        endsAt: input.endsAt ?? null,
      },
    });
  }

  async update(
    id: string,
    input: UpdateBannerInput,
  ): Promise<BannerEntity> {
    return prisma.banner.update({
      where: { id },
      data: input,
    });
  }

  async delete(id: string): Promise<BannerEntity> {
    return prisma.banner.delete({
      where: { id },
    });
  }
}
