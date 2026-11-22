import { PrismaCartRepository } from "./infrastructure/repositories/prisma-cart.repository";

import { GetCartUseCase } from "./application/use-cases/get-cart.use-case";
import { AddCartItemUseCase } from "./application/use-cases/add-cart-item.use-case";
import { UpdateCartItemUseCase } from "./application/use-cases/update-cart-item.use-case";
import { RemoveCartItemUseCase } from "./application/use-cases/remove-cart-item.use-case";
import { ClearCartUseCase } from "./application/use-cases/clear-cart.use-case";

const cartRepository = new PrismaCartRepository();

export const cartModule = {
  getCart: new GetCartUseCase(cartRepository),
  addItem: new AddCartItemUseCase(cartRepository),
  updateItem: new UpdateCartItemUseCase(cartRepository),
  removeItem: new RemoveCartItemUseCase(cartRepository),
  clearCart: new ClearCartUseCase(cartRepository),
};
