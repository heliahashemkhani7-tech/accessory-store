export type CartItemEntity = {
  id: string;
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  preparationMinDays: number;
  preparationMaxDays: number;
  productImage: {
    url: string;
    thumbnailUrl: string | null;
    alt: string;
  } | null;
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