import type { InventoryChangeInput, InventoryRepository } from "../../domain/repositories/inventory.repository";

export class DecreaseStockUseCase {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  execute(input: InventoryChangeInput) {
    return this.inventoryRepository.decreaseStock(input);
  }
}