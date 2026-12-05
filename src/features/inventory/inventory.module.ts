import { PrismaInventoryRepository } from "./infrastructure/repositories/prisma-inventory.repository";

import { GetInventoryByVariantUseCase } from "./application/use-cases/get-inventory-by-variant.use-case";
import { ListInventoriesUseCase } from "./application/use-cases/list-inventories.use-case";
import { IncreaseStockUseCase } from "./application/use-cases/increase-stock.use-case";
import { DecreaseStockUseCase } from "./application/use-cases/decrease-stock.use-case";
import { AdjustStockUseCase } from "./application/use-cases/adjust-stock.use-case";
import { ReserveStockUseCase } from "./application/use-cases/reserve-stock.use-case";
import { ReleaseStockUseCase } from "./application/use-cases/release-stock.use-case";
import { UpdateLowStockThresholdUseCase } from "./application/use-cases/update-low-stock-threshold.use-case";

const inventoryRepository = new PrismaInventoryRepository();

export const inventoryModule = {
  getInventoryByVariant: new GetInventoryByVariantUseCase(inventoryRepository),
  listInventories: new ListInventoriesUseCase(inventoryRepository),
  increaseStock: new IncreaseStockUseCase(inventoryRepository),
  decreaseStock: new DecreaseStockUseCase(inventoryRepository),
  adjustStock: new AdjustStockUseCase(inventoryRepository),
  reserveStock: new ReserveStockUseCase(inventoryRepository),
  releaseStock: new ReleaseStockUseCase(inventoryRepository),
  updateLowStockThreshold: new UpdateLowStockThresholdUseCase(inventoryRepository),
};