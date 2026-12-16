import type { OrderRepository } from "../../domain/repositories/order.repository";

export class GetAdminOrderByIdUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(orderId: string) {
    return this.orderRepository.findByIdForAdmin(orderId);
  }
}
