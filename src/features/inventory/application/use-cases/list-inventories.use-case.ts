import type {
  InventoryFilters,
  InventoryRepository,
} from "../../domain/repositories/inventory.repository";

export class ListInventoriesUseCase {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  execute(filters: InventoryFilters) {
    return this.inventoryRepository.findMany(filters);
  }
}