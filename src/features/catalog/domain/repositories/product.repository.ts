import type { ProductEntity, ProductStatus } from "../entities/product.entity";

export type CreateProductInput = {
  name: string;
  slug: string;
  description?: string | null;
  status?: ProductStatus;
  categoryId: string;
  brandId?: string | null;
};

export type UpdateProductInput = Partial<CreateProductInput>;

export type ProductFilters = {
  search?: string;
  categoryId?: string;
  brandId?: string;
  status?: ProductStatus;
  page?: number;
  limit?: number;
};

export type PaginatedProducts = {
  items: ProductEntity[];
  total: number;
};

export interface ProductRepository {
  create(data: CreateProductInput): Promise<ProductEntity>;

  findById(id: string): Promise<ProductEntity | null>;

  findBySlug(slug: string): Promise<ProductEntity | null>;

  findMany(filters: ProductFilters): Promise<PaginatedProducts>;

  update(id: string, data: UpdateProductInput): Promise<ProductEntity>;

  delete(id: string): Promise<void>;
  categoryExists(id: string): Promise<boolean>;

  brandExists(id: string): Promise<boolean>;

  slugExists(slug: string, excludeId?: string): Promise<boolean>;

  hasOrderHistory(id: string): Promise<boolean>;
}
