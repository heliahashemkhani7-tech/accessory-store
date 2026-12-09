import type { ProductImageEntity } from "../entities/product-image.entity";

export type CreateProductImageInput = {
  productId: string;
  fileId: string;
  mediaId: string;
  url: string;
  thumbnailUrl?: string | null;
  alt?: string | null;
  sortOrder?: number;
  isPrimary?: boolean;
};

export type UpdateProductImageInput = {
  alt?: string | null;
  sortOrder?: number;
  isPrimary?: boolean;
};

export interface ProductImageRepository {
  productExists(productId: string): Promise<boolean>;
  findById(id: string): Promise<ProductImageEntity | null>;
  findByFileId(fileId: string): Promise<ProductImageEntity | null>;
  findByProductId(productId: string): Promise<ProductImageEntity[]>;
  create(data: CreateProductImageInput): Promise<ProductImageEntity>;
  update(id: string, data: UpdateProductImageInput): Promise<ProductImageEntity>;
  reorder(productId: string, imageId: string, targetImageId: string): Promise<void>;
  delete(id: string): Promise<void>;
}
