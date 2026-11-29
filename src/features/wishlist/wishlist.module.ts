import { PrismaWishlistRepository } from "./infrastructure/repositories/prisma-wishlist.repository";

import { GetWishlistUseCase } from "./application/use-cases/get-wishlist.use-case";
import { AddWishlistProductUseCase } from "./application/use-cases/add-wishlist-product.use-case";
import { RemoveWishlistItemUseCase } from "./application/use-cases/remove-wishlist-item.use-case";
import { ClearWishlistUseCase } from "./application/use-cases/clear-wishlist.use-case";

const wishlistRepository = new PrismaWishlistRepository();

export const wishlistModule = {
  getWishlist: new GetWishlistUseCase(wishlistRepository),
  addProduct: new AddWishlistProductUseCase(wishlistRepository),
  removeItem: new RemoveWishlistItemUseCase(wishlistRepository),
  clearWishlist: new ClearWishlistUseCase(wishlistRepository),
};