import { PrismaOrderRepository } from "./infrastructure/repositories/prisma-order.repository";

import { CreateOrderUseCase } from "./application/use-cases/create-order.use-case";
import { GetOrderByIdUseCase } from "./application/use-cases/get-order-by-id.use-case";
import { GetAdminOrderByIdUseCase } from "./application/use-cases/get-admin-order-by-id.use-case";
import { GetMyOrdersUseCase } from "./application/use-cases/get-my-orders.use-case";
import { GetAllOrdersUseCase } from "./application/use-cases/get-all-orders.use-case";
import { UpdateOrderStatusUseCase } from "./application/use-cases/update-order-status.use-case";
import { CancelOrderUseCase } from "./application/use-cases/cancel-order.use-case";

const orderRepository = new PrismaOrderRepository();

export const ordersModule = {
  createOrder: new CreateOrderUseCase(orderRepository),
  getOrderById: new GetOrderByIdUseCase(orderRepository),
  getAdminOrderById: new GetAdminOrderByIdUseCase(orderRepository),
  getMyOrders: new GetMyOrdersUseCase(orderRepository),
  getAllOrders: new GetAllOrdersUseCase(orderRepository),
  updateOrderStatus: new UpdateOrderStatusUseCase(orderRepository),
  cancelOrder: new CancelOrderUseCase(orderRepository),
};