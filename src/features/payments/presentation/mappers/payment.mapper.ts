import type {
  PaymentEntity,
  PaymentTransactionEntity,
} from "../../domain/entities/payment.entity";

export const paymentInclude = {
  transactions: {
    orderBy: {
      createdAt: "asc" as const,
    },
  },
} as const;

type PrismaPayment = {
  id: string;
  orderId: string;
  amount: { toNumber(): number };
  status: PaymentEntity["status"];
  provider: PaymentEntity["provider"];
  authority: string | null;
  referenceId: string | null;
  trackingCode: string | null;
  paidAt: Date | null;
  transactions: Array<{
    id: string;
    status: PaymentTransactionEntity["status"];
    amount: { toNumber(): number };
    providerTransactionId: string | null;
    errorMessage: string | null;
    createdAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
};

export function toPaymentEntity(payment: PrismaPayment): PaymentEntity {
  const transactions: PaymentTransactionEntity[] =
    payment.transactions.map((transaction) => ({
      id: transaction.id,
      status: transaction.status,
      amount: transaction.amount.toNumber(),
      providerTransactionId: transaction.providerTransactionId,
      errorMessage: transaction.errorMessage,
      createdAt: transaction.createdAt,
    }));

  return {
    id: payment.id,
    orderId: payment.orderId,
    amount: payment.amount.toNumber(),
    status: payment.status,
    provider: payment.provider,
    authority: payment.authority,
    referenceId: payment.referenceId,
    trackingCode: payment.trackingCode,
    paidAt: payment.paidAt,
    transactions,
    createdAt: payment.createdAt,
    updatedAt: payment.updatedAt,
  };
}