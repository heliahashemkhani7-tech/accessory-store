import type {
  ShipmentEntity,
  ShipmentStatus,
  ShippingMethodEntity,
} from "../entities/shipping.entity";

export type CreateShippingMethodInput = {
  name: string;
  description?: string | null;
  baseCost: number;
  deliveryMinDays?: number;
  deliveryMaxDays?: number;
  isActive?: boolean;
};

export type UpdateShippingMethodInput = {
  id: string;
  name?: string;
  description?: string | null;
  baseCost?: number;
  deliveryMinDays?: number;
  deliveryMaxDays?: number;
  isActive?: boolean;
};

export type CreateShipmentInput = {
  orderId: string;
  shippingMethodId?: string | null;
  trackingCode?: string | null;
  note?: string | null;
};

export type UpdateShipmentInput = {
  orderId: string;
  status: ShipmentStatus;
  trackingCode?: string | null;
  note?: string | null;
  reason?: string | null;
  changedById: string;
};

export interface ShippingRepository {
  findMethods(): Promise<ShippingMethodEntity[]>;
  createMethod(input: CreateShippingMethodInput): Promise<ShippingMethodEntity>;
  updateMethod(input: UpdateShippingMethodInput): Promise<ShippingMethodEntity>;
  createShipment(input: CreateShipmentInput): Promise<ShipmentEntity>;
  updateShipment(input: UpdateShipmentInput): Promise<ShipmentEntity>;
  findShipment(orderId: string): Promise<ShipmentEntity | null>;
}

