import type { BrandEntity } from "../entities/brand.entity";

export type CreateBrandInput = {
  name: string;
  slug: string;
  description?: string | null;
  logo?: string | null;
  mediaId?: string | null;
  website?: string | null;
  isActive?: boolean;
  categoryIds?: string[];
};

export type UpdateBrandInput = Partial<CreateBrandInput>;

export interface BrandRepository {
  findMany(includeInactive?: boolean): Promise<BrandEntity[]>;
  findById(id: string): Promise<BrandEntity | null>;
  create(input: CreateBrandInput): Promise<BrandEntity>;
  update(id: string, input: UpdateBrandInput): Promise<BrandEntity>;
  deactivate(id: string): Promise<BrandEntity>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
  categoriesExist(categoryIds: string[]): Promise<boolean>;
}
