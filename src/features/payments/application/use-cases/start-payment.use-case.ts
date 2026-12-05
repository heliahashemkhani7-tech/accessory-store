import type {
  PaymentRepository,
  StartPaymentInput,
} from "../../domain/repositories/payment.repository";

export class StartPaymentUseCase {
  constructor(private readonly paymentRepository: PaymentRepository) {}

  execute(input: StartPaymentInput) {
    return this.paymentRepository.start(input);
  }
}