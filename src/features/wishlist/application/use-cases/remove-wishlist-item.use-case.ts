import type {
  RemoveWishlistItemInput,
  WishlistRepository,
} from "../../domain/repositories/wishlist.repository";

export class RemoveWishlistItemUseCase {
  constructor(private readonly wishlistRepository: WishlistRepository) {}

  async execute(input: RemoveWishlistItemInput) {
    return this.wishlistRepository.removeItem(input);
  }
}