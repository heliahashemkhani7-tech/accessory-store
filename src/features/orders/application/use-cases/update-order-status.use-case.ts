import type {
  OrderRepository,
  UpdateOrderStatusInput,
} from "../../domain/repositories/order.repository";

export class UpdateOrderStatusUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(input: UpdateOrderStatusInput) {
    return this.orderRepository.updateStatus(input);
  }
}