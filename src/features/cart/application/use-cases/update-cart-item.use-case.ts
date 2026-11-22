import type {
  CartRepository,
  UpdateCartItemInput,
} from "../../domain/repositories/cart.repository";

export class UpdateCartItemUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(input: UpdateCartItemInput) {
    return this.cartRepository.updateItem(input);
  }
}
