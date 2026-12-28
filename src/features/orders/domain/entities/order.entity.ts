export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type OrderItemEntity = {
  id: string;
  productId: string | null;
  variantId: string | null;
  productName: string;
  variantName: string | null;
  sku: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
};

export type OrderEntity = {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  estimatedDeliveryMinDays: number | null;
  estimatedDeliveryMaxDays: number | null;
  discountId: string | null;
  note: string | null;
  shippingFullName: string;
  shippingPhone: string;
  shippingProvince: string;
  shippingCity: string;
  shippingAddress: string;
  shippingPostalCode: string | null;
  items: OrderItemEntity[];
  createdAt: Date;
  updatedAt: Date;
};

export type PaginatedOrders = {
  items: OrderEntity[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
};