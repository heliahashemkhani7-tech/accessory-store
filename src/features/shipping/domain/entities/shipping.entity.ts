export type ShipmentStatus =
  | "PENDING"
  | "PREPARING"
  | "SHIPPED"
  | "DELIVERED"
  | "RETURNED"
  | "CANCELLED";

export type ShippingMethodEntity = {
  id: string;
  name: string;
  description: string | null;
  baseCost: number;
  deliveryMinDays: number;
  deliveryMaxDays: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type ShipmentEntity = {
  id: string;
  orderId: string;
  shippingMethodId: string | null;
  shippingMethod: ShippingMethodEntity | null;
  status: ShipmentStatus;
  trackingCode: string | null;
  shippedAt: Date | null;
  deliveredAt: Date | null;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
};