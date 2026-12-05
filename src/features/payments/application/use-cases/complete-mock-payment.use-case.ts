import type {
  CompleteMockPaymentInput,
  PaymentRepository,
} from "../../domain/repositories/payment.repository";

export class CompleteMockPaymentUseCase {
  constructor(private readonly paymentRepository: PaymentRepository) {}

  execute(input: CompleteMockPaymentInput) {
    return this.paymentRepository.completeMock(input);
  }
}