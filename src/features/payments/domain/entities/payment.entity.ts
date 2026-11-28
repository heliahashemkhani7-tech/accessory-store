export type PaymentStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentProvider =
  | "MOCK"
  | "ZARINPAL"
  | "IDPAY"
  | "OTHER";

export type MockPaymentOutcome = "SUCCESS" | "FAILED";

export type PaymentTransactionEntity = {
  id: string;
  status: PaymentStatus;
  amount: number;
  providerTransactionId: string | null;
  errorMessage: string | null;
  createdAt: Date;
};

export type PaymentEntity = {
  id: string;
  orderId: string;
  amount: number;
  status: PaymentStatus;
  provider: PaymentProvider;
  authority: string | null;
  referenceId: string | null;
  trackingCode: string | null;
  paidAt: Date | null;
  transactions: PaymentTransactionEntity[];
  createdAt: Date;
  updatedAt: Date;
};