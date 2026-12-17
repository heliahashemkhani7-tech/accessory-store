import type { BannerEntity } from "../entities/banner.entity";

export type CreateBannerInput = {
  title?: string | null;
  subtitle?: string | null;
  image: string;
  mediaId: string;
  link?: string | null;
  isActive?: boolean;
  sortOrder?: number;
  startsAt?: Date | null;
  endsAt?: Date | null;
};

export type UpdateBannerInput = Partial<Omit<CreateBannerInput, "mediaId">> & {
  mediaId?: string | null;
};

export interface BannerRepository {
  findMany(includeInactive?: boolean): Promise<BannerEntity[]>;
  findById(id: string): Promise<BannerEntity | null>;
  syncScheduledStatuses(now?: Date): Promise<number>;
  create(input: CreateBannerInput): Promise<BannerEntity>;
  update(id: string, input: UpdateBannerInput): Promise<BannerEntity>;
  delete(id: string): Promise<BannerEntity>;
}

