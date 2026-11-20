import type {
  InventoryEntity,
  PaginatedInventories,
} from "../entities/inventory.entity";

export type InventoryChangeInput = {
  variantId: string;
  quantity: number;
  note?: string | null;
  referenceId?: string | null;
};

export type AdjustInventoryInput = {
  variantId: string;
  newQuantity: number;
  note?: string | null;
  referenceId?: string | null;
};

export type InventoryFilters = {
  search?: string;
  lowStockOnly?: boolean;
  page?: number;
  limit?: number;
};

export type UpdateLowStockThresholdInput = {
  variantId: string;
  threshold: number;
};

export interface InventoryRepository {
  findByVariantId(variantId: string): Promise<InventoryEntity | null>;

  findMany(filters: InventoryFilters): Promise<PaginatedInventories>;

  increaseStock(input: InventoryChangeInput): Promise<InventoryEntity>;

  decreaseStock(input: InventoryChangeInput): Promise<InventoryEntity>;

  adjustStock(input: AdjustInventoryInput): Promise<InventoryEntity>;

  reserveStock(input: InventoryChangeInput): Promise<InventoryEntity>;

  releaseStock(input: InventoryChangeInput): Promise<InventoryEntity>;

  updateLowStockThreshold(
    input: UpdateLowStockThresholdInput,
  ): Promise<InventoryEntity>;
}