import type { CartEntity } from "../entities/cart.entity";

export type AddCartItemInput = {
  userId: string;
  variantId: string;
  quantity: number;
};

export type UpdateCartItemInput = {
  userId: string;
  itemId: string;
  quantity: number;
};

export type RemoveCartItemInput = {
  userId: string;
  itemId: string;
};

export interface CartRepository {
  findByUserId(userId: string): Promise<CartEntity>;
  addItem(input: AddCartItemInput): Promise<CartEntity>;
  updateItem(input: UpdateCartItemInput): Promise<CartEntity>;
  removeItem(input: RemoveCartItemInput): Promise<CartEntity>;
  clearCart(userId: string): Promise<CartEntity>;
}
