export type CartItemEntity = {
  id: string;
  variantId: string;
  productId: string;
  productName: string;
  variantName: string | null;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  hasActiveDirectDiscount: boolean;
  quantity: number;
  subtotal: number;
  availableQuantity: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type CartEntity = {
  id: string;
  userId: string;
  items: CartItemEntity[];
  totalItems: number;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
};
