import { PrismaCartRepository } from "./infrastructure/repositories/prisma-cart.repository";
import { PrismaSavedCartRepository } from "./infrastructure/repositories/prisma-saved-cart.repository";

import { GetCartUseCase } from "./application/use-cases/get-cart.use-case";
import { AddCartItemUseCase } from "./application/use-cases/add-cart-item.use-case";
import { UpdateCartItemUseCase } from "./application/use-cases/update-cart-item.use-case";
import { RemoveCartItemUseCase } from "./application/use-cases/remove-cart-item.use-case";
import { ClearCartUseCase } from "./application/use-cases/clear-cart.use-case";
import { SaveCartUseCase } from "./application/use-cases/save-cart.use-case";

const cartRepository = new PrismaCartRepository();
const savedCartRepository = new PrismaSavedCartRepository();

export const cartModule = {
  getCart: new GetCartUseCase(cartRepository),
  addItem: new AddCartItemUseCase(cartRepository),
  updateItem: new UpdateCartItemUseCase(cartRepository),
  removeItem: new RemoveCartItemUseCase(cartRepository),
  clearCart: new ClearCartUseCase(cartRepository),
  saveCart: new SaveCartUseCase(savedCartRepository),

  listSavedCarts: {
    execute: (userId: string) => savedCartRepository.findByUserId(userId),
  },

  deleteSavedCart: {
    execute: (userId: string, savedCartId: string) =>
      savedCartRepository.delete(userId, savedCartId),
  },

  restoreSavedCart: {
    execute: (userId: string, savedCartId: string) =>
      savedCartRepository.restore(userId, savedCartId),
  },
};
