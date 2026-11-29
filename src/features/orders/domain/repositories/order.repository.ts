import type {
  OrderEntity,
  OrderStatus,
  PaginatedOrders,
} from "../entities/order.entity";

export type CreateOrderInput = {
  userId: string;
  shippingMethodId: string;
  shippingFullName: string;
  shippingPhone: string;
  shippingProvince: string;
  shippingCity: string;
  shippingAddress: string;
  shippingPostalCode?: string | null;
  note?: string | null;
  couponCode?: string | null;
};

export type GetOrderInput = {
  orderId: string;
  userId: string;
};

export type ListOrdersInput = {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  search?: string;
};

export type UpdateOrderStatusInput = {
  orderId: string;
  status: OrderStatus;
};

export interface OrderRepository {
  create(input: CreateOrderInput): Promise<OrderEntity>;
  findById(input: GetOrderInput): Promise<OrderEntity>;
  findManyByUser(
    userId: string,
    filters: ListOrdersInput,
  ): Promise<PaginatedOrders>;
  findMany(filters: ListOrdersInput): Promise<PaginatedOrders>;
  updateStatus(input: UpdateOrderStatusInput): Promise<OrderEntity>;
  cancel(input: GetOrderInput): Promise<OrderEntity>;
}