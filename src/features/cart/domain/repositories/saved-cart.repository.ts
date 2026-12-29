import type {
  SavedCartEntity,
  SavedCartItemSnapshot,
} from "../entities/saved-cart.entity";
import type { CartEntity } from "@/features/cart/domain/entities/cart.entity";

export type SaveCartInput = {
  userId: string;
  items: SavedCartItemSnapshot[];
};

export interface SavedCartRepository {
  save(input: SaveCartInput): Promise<SavedCartEntity>;
  findByUserId(userId: string): Promise<SavedCartEntity[]>;
  delete(userId: string, savedCartId: string): Promise<void>;
  restore(userId: string, savedCartId: string): Promise<CartEntity>;
}
