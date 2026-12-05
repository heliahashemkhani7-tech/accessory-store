import type { CartRepository } from "../../domain/repositories/cart.repository";

export class ClearCartUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(userId: string) {
    return this.cartRepository.clearCart(userId);
  }
}
