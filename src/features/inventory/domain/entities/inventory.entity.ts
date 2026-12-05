export type InventoryLogType =
  | "INCREASE"
  | "DECREASE"
  | "ADJUSTMENT"
  | "RESERVATION"
  | "RELEASE";

export type InventoryLogEntity = {
  id: string;
  type: InventoryLogType;
  quantity: number;
  note: string | null;
  referenceId: string | null;
  createdAt: Date;
};

export type InventoryEntity = {
  id: string;
  variantId: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
  isLowStock: boolean;
  logs: InventoryLogEntity[];
  createdAt: Date;
  updatedAt: Date;
};

export type PaginatedInventories = {
  items: InventoryEntity[];
  total: number;
};