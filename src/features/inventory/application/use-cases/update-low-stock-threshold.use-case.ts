import { InventoryNotFoundError } from "../../domain/errors/inventory.errors";
import type {
  InventoryRepository,
  UpdateLowStockThresholdInput,
} from "../../domain/repositories/inventory.repository";

export class UpdateLowStockThresholdUseCase {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  async execute(input: UpdateLowStockThresholdInput) {
    const inventory = await this.inventoryRepository.findByVariantId(input.variantId);

    if (!inventory) {
      throw new InventoryNotFoundError(input.variantId);
    }

    return this.inventoryRepository.updateLowStockThreshold(input);
  }
}