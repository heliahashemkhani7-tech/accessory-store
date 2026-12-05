import type { WishlistRepository } from "../../domain/repositories/wishlist.repository";

export class ClearWishlistUseCase {
  constructor(private readonly wishlistRepository: WishlistRepository) {}

  async execute(userId: string) {
    return this.wishlistRepository.clearWishlist(userId);
  }
}