import type { CategoryEntity } from "../entities/category.entity";

export type CreateCategoryInput = {
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  mediaId?: string | null;
  parentId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
};

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

export interface CategoryRepository {
  findMany(includeInactive?: boolean): Promise<CategoryEntity[]>;
  findById(id: string): Promise<CategoryEntity | null>;
  create(input: CreateCategoryInput): Promise<CategoryEntity>;
  update(id: string, input: UpdateCategoryInput): Promise<CategoryEntity>;
  deactivate(id: string): Promise<CategoryEntity>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
  getParentDepth(parentId: string): Promise<number>;
  wouldCreateCycle(categoryId: string, parentId: string): Promise<boolean>;
  getSubtreeHeight(categoryId: string): Promise<number>;
}
