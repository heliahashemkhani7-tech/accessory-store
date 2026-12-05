import type {
  CartRepository,
  RemoveCartItemInput,
} from "../../domain/repositories/cart.repository";

export class RemoveCartItemUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(input: RemoveCartItemInput) {
    return this.cartRepository.removeItem(input);
  }
}
