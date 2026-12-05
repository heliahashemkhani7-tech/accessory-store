import type { Inventory, InventoryLog } from "@/generated/prisma/client";
import type {
  InventoryEntity,
  InventoryLogEntity,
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