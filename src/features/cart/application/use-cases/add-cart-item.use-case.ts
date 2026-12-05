import type {
  AddCartItemInput,
  CartRepository,
} from "../../domain/repositories/cart.repository";

export class AddCartItemUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  execute(input: AddCartItemInput) {
    return this.cartRepository.addItem(input);
  }
}
