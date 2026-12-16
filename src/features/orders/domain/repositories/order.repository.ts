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

export type OrderDetails = OrderEntity & {
  payments: Array<{
    id: string;
    amount: number;
    status: "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED" | "REFUNDED";
    provider: "MOCK" | "ZARINPAL" | "IDPAY" | "OTHER";
    referenceId: string | null;
    trackingCode: string | null;
    paidAt: Date | null;
    createdAt: Date;
    transactions: Array<{
      id: string;
      status: "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED" | "REFUNDED";
      amount: number;
      providerTransactionId: string | null;
      errorMessage: string | null;
      createdAt: Date;
    }>;
  }>;
};

export type ListOrdersInput = {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  statuses?: OrderStatus[];
  search?: string;
};

export type UpdateOrderStatusInput = {
  orderId: string;
  status: OrderStatus;
};

export interface OrderRepository {
  create(input: CreateOrderInput): Promise<OrderEntity>;
  findById(input: GetOrderInput): Promise<OrderDetails>;
  findByIdForAdmin(orderId: string): Promise<OrderDetails>;
  findManyByUser(
    userId: string,
    filters: ListOrdersInput,
  ): Promise<PaginatedOrders>;
  findMany(filters: ListOrdersInput): Promise<PaginatedOrders>;
  updateStatus(input: UpdateOrderStatusInput): Promise<OrderEntity>;
  cancel(input: GetOrderInput): Promise<OrderEntity>;
}