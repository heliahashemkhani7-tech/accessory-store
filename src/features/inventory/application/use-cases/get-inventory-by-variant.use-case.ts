import { InventoryNotFoundError } from "../../domain/errors/inventory.errors";
import type { InventoryRepository } from "../../domain/repositories/inventory.repository";

export class GetInventoryByVariantUseCase {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  async execute(variantId: string) {
    const inventory = await this.inventoryRepository.findByVariantId(variantId);

    if (!inventory) {
      throw new InventoryNotFoundError(variantId);
    }

    return inventory;
  }
}