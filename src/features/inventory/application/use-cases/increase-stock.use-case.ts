import type { InventoryChangeInput, InventoryRepository } from "../../domain/repositories/inventory.repository";

export class IncreaseStockUseCase {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  execute(input: InventoryChangeInput) {
    return this.inventoryRepository.increaseStock(input);
  }
}