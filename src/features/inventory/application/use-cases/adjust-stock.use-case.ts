import type { AdjustInventoryInput, InventoryRepository } from "../../domain/repositories/inventory.repository";

export class AdjustStockUseCase {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  execute(input: AdjustInventoryInput) {
    return this.inventoryRepository.adjustStock(input);
  }
}