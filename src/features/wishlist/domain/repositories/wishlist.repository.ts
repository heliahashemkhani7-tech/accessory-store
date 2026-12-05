import type { WishlistEntity } from "../entities/wishlist.entity";

export type AddWishlistProductInput = {
  userId: string;
  productId: string;
};

export type RemoveWishlistItemInput = {
  userId: string;
  itemId: string;
};

export interface WishlistRepository {
  findByUserId(userId: string): Promise<WishlistEntity>;
  addProduct(input: AddWishlistProductInput): Promise<WishlistEntity>;
  removeItem(input: RemoveWishlistItemInput): Promise<WishlistEntity>;
  clearWishlist(userId: string): Promise<WishlistEntity>;
}