import type {
  ListOrdersInput,
  OrderRepository,
} from "../../domain/repositories/order.repository";

export class GetAllOrdersUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(filters: ListOrdersInput) {
    return this.orderRepository.findMany(filters);
  }
}