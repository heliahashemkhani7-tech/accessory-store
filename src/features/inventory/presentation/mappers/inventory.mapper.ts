import type { Inventory, InventoryLog } from "@/generated/prisma/client";
import type {
  InventoryEntity,
  InventoryLogEntity,
  InventoryListItemEntity,
} from "../../domain/entities/inventory.entity";

type InventoryWithLogs = Inventory & {
  logs: InventoryLog[];
};

function toInventoryLogEntity(log: InventoryLog): InventoryLogEntity {
  return {
    id: log.id,
    type: log.type,
    quantity: log.quantity,
    note: log.note,
    referenceId: log.referenceId,
    createdAt: log.createdAt,
  };
}

export function toInventoryEntity(
  inventory: InventoryWithLogs,
): InventoryEntity {
  const availableQuantity =
    inventory.quantity - inventory.reservedQuantity;

  return {
    id: inventory.id,
    variantId: inventory.variantId,
    quantity: inventory.quantity,
    reservedQuantity: inventory.reservedQuantity,
    availableQuantity,
    lowStockThreshold: inventory.lowStockThreshold,
    isLowStock: availableQuantity <= inventory.lowStockThreshold,
    logs: inventory.logs.map(toInventoryLogEntity),
    createdAt: inventory.createdAt,
    updatedAt: inventory.updatedAt,
  };
}

type InventoryListVariant = {
  id: string;
  sku: string;
  name: string | null;
  product: {
    name: string;
  };
  inventory: {
    quantity: number;
    reservedQuantity: number;
    lowStockThreshold: number;
  } | null;
};

export function toInventoryListItemEntity(
  variant: InventoryListVariant,
): InventoryListItemEntity {
  const inventory = variant.inventory;
  const quantity = inventory?.quantity ?? 0;
  const reservedQuantity = inventory?.reservedQuantity ?? 0;
  const availableQuantity = quantity - reservedQuantity;
  const lowStockThreshold = inventory?.lowStockThreshold ?? 5;

  return {
    variantId: variant.id,
    productName: variant.product.name,
    variantName: variant.name,
    sku: variant.sku,
    hasInventory: inventory !== null,
    quantity,
    reservedQuantity,
    availableQuantity,
    lowStockThreshold,
    isLowStock: inventory === null || availableQuantity <= lowStockThreshold,
  };
}
