import { CompleteMockPaymentUseCase } from "./application/use-cases/complete-mock-payment.use-case";
import { StartPaymentUseCase } from "./application/use-cases/start-payment.use-case";
import { PrismaPaymentRepository } from "./infrastructure/repositories/prisma-payment.repository";

const paymentRepository = new PrismaPaymentRepository();

export const paymentsModule = {
  startPayment: new StartPaymentUseCase(paymentRepository),
  completeMockPayment: new CompleteMockPaymentUseCase(paymentRepository),
};