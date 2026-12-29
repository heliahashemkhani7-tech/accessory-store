import type { SavedCartRepository } from "../../domain/repositories/saved-cart.repository";
import type { SaveCartInput } from "../../domain/repositories/saved-cart.repository";

export class SaveCartUseCase {
  constructor(private readonly repository: SavedCartRepository) {}

  execute(input: SaveCartInput) {
    if (input.items.length === 0) {
      throw new Error("Cannot save an empty cart.");
    }

    return this.repository.save(input);
  }
}