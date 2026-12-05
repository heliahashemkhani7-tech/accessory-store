import type {
  CreateOrderInput,
  OrderRepository,
} from "../../domain/repositories/order.repository";

export class CreateOrderUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(input: CreateOrderInput) {
    return this.orderRepository.create(input);
  }
}