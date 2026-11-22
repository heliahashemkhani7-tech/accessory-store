import type {
  GetOrderInput,
  OrderRepository,
} from "../../domain/repositories/order.repository";

export class GetOrderByIdUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(input: GetOrderInput) {
    return this.orderRepository.findById(input);
  }
}