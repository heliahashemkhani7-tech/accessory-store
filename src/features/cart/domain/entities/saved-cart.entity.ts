export type SavedCartItemSnapshot = {
  variantId: string;
  quantity: number;
};

export type SavedCartEntity = {
  id: string;
  userId: string;
  items: SavedCartItemSnapshot[];
  createdAt: Date;
  updatedAt: Date;
};