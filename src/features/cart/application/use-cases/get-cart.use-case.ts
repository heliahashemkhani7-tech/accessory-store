import type { CartRepository } from "../../domain/repositories/cart.repository";

export class GetCartUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(userId: string) {
    return this.cartRepository.findByUserId(userId);
  }
}
