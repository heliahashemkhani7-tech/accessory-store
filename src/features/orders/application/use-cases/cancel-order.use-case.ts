import type {
  GetOrderInput,
  OrderRepository,
} from "../../domain/repositories/order.repository";

export class CancelOrderUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(input: GetOrderInput) {
    return this.orderRepository.cancel(input);
  }
}