import type {
  OrderEntity,
  OrderItemEntity,
} from "../../domain/entities/order.entity";

export const orderInclude = {
  items: {
    orderBy: {
      createdAt: "asc" as const,
    },
  },
} as const;

type PrismaOrder = {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderEntity["status"];
  subtotal: { toNumber(): number };
  discountAmount: { toNumber(): number };
  shippingCost: { toNumber(): number };
  total: { toNumber(): number };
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
  items: Array<{
    id: string;
    productId: string | null;
    variantId: string | null;
    productName: string;
    variantName: string | null;
    sku: string;
    unitPrice: { toNumber(): number };
    quantity: number;
    totalPrice: { toNumber(): number };
  }>;
  createdAt: Date;
  updatedAt: Date;
};

export function toOrderEntity(order: PrismaOrder): OrderEntity {
  const items: OrderItemEntity[] = order.items.map((item) => ({
    id: item.id,
    productId: item.productId,
    variantId: item.variantId,
    productName: item.productName,
    variantName: item.variantName,
    sku: item.sku,
    unitPrice: item.unitPrice.toNumber(),
    quantity: item.quantity,
    totalPrice: item.totalPrice.toNumber(),
  }));

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    status: order.status,
    subtotal: order.subtotal.toNumber(),
    discountAmount: order.discountAmount.toNumber(),
    shippingCost: order.shippingCost.toNumber(),
    total: order.total.toNumber(),
    estimatedDeliveryMinDays: order.estimatedDeliveryMinDays,
    estimatedDeliveryMaxDays: order.estimatedDeliveryMaxDays,
    discountId: order.discountId,
    note: order.note,
    shippingFullName: order.shippingFullName,
    shippingPhone: order.shippingPhone,
    shippingProvince: order.shippingProvince,
    shippingCity: order.shippingCity,
    shippingAddress: order.shippingAddress,
    shippingPostalCode: order.shippingPostalCode,
    items,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}