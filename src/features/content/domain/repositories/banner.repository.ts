import type { BannerEntity } from "../entities/banner.entity";

export type CreateBannerInput = {
  title?: string | null;
  subtitle?: string | null;
  image: string;
  link?: string | null;
  isActive?: boolean;
  sortOrder?: number;
  startsAt?: Date | null;
  endsAt?: Date | null;
};

export type UpdateBannerInput = Partial<CreateBannerInput>;

export interface BannerRepository {
  findMany(includeInactive?: boolean): Promise<BannerEntity[]>;
  findById(id: string): Promise<BannerEntity | null>;
  create(input: CreateBannerInput): Promise<BannerEntity>;
  update(id: string, input: UpdateBannerInput): Promise<BannerEntity>;
  delete(id: string): Promise<BannerEntity>;
}
