import type { ProductVariantEntity } from "../entities/product-variant.entity";

export type CreateVariantInput = {
  productId: string;
  sku: string;
  name?: string | null;
  price: number;
  compareAtPrice?: number | null;
  discountPrice?: number | null;
  discountStartsAt?: Date | null;
  discountEndsAt?: Date | null;
  discountIsActive?: boolean;
  isActive?: boolean;
  attributeValueIds: string[];
};

export type UpdateVariantInput = {
  sku?: string;
  name?: string | null;
  price?: number;
  compareAtPrice?: number | null;
  discountPrice?: number | null;
  discountStartsAt?: Date | null;
  discountEndsAt?: Date | null;
  discountIsActive?: boolean;
  isActive?: boolean;
  attributeValueIds?: string[];
};

export interface ProductVariantRepository {
  productExists(productId: string): Promise<boolean>;
  skuExists(sku: string, excludeId?: string): Promise<boolean>;
  attributeValuesAreValid(productId: string, ids: string[]): Promise<boolean>;
  findById(id: string): Promise<ProductVariantEntity | null>;
  findByProductId(productId: string): Promise<ProductVariantEntity[]>;
  create(data: CreateVariantInput): Promise<ProductVariantEntity>;
  update(id: string, data: UpdateVariantInput): Promise<ProductVariantEntity>;
  deactivate(id: string): Promise<void>;
}
