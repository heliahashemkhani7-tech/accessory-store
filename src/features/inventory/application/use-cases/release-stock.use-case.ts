import type { InventoryChangeInput, InventoryRepository } from "../../domain/repositories/inventory.repository";

export class ReleaseStockUseCase {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  execute(input: InventoryChangeInput) {
    return this.inventoryRepository.releaseStock(input);
  }
}