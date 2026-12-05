import type {
  ListOrdersInput,
  OrderRepository,
} from "../../domain/repositories/order.repository";

export class GetMyOrdersUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(userId: string, filters: ListOrdersInput) {
    return this.orderRepository.findManyByUser(userId, filters);
  }
}