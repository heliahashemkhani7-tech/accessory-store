import type {
  MockPaymentOutcome,
  PaymentEntity,
} from "../entities/payment.entity";

export type StartPaymentInput = {
  userId: string;
  orderId: string;
};

export type CompleteMockPaymentInput = {
  userId: string;
  paymentId: string;
  outcome: MockPaymentOutcome;
};

export interface PaymentRepository {
  start(input: StartPaymentInput): Promise<PaymentEntity>;

  completeMock(
    input: CompleteMockPaymentInput,
  ): Promise<PaymentEntity>;
}