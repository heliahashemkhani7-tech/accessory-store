import type { WishlistRepository } from "../../domain/repositories/wishlist.repository";

export class GetWishlistUseCase {
  constructor(private readonly wishlistRepository: WishlistRepository) {}

  async execute(userId: string) {
    return this.wishlistRepository.findByUserId(userId);
  }
}