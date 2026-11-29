import type {
  AddWishlistProductInput,
  WishlistRepository,
} from "../../domain/repositories/wishlist.repository";

export class AddWishlistProductUseCase {
  constructor(private readonly wishlistRepository: WishlistRepository) {}

  async execute(input: AddWishlistProductInput) {
    return this.wishlistRepository.addProduct(input);
  }
}