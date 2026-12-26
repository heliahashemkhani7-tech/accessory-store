export type ReturnRequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "IN_TRANSIT"
  | "RECEIVED"
  | "INSPECTING"
  | "ACCEPTED"
  | "PARTIALLY_ACCEPTED"
  | "REFUND_PENDING"
  | "REFUNDED"
  | "COMPLETED"
  | "CANCELLED";

export type ReturnItemCondition =
  | "UNKNOWN"
  | "SELLABLE"
  | "DAMAGED"
  | "WRONG_ITEM"
  | "INCOMPLETE";

export type RefundStatus =
  | "PENDING"
  | "PROCESSING"
  | "SUCCEEDED"
  | "FAILED";

export type RefundEntity = {
  id: string;
  amount: number;
  status: RefundStatus;
  processedAt: Date | null;
  createdAt: Date;
};

export type ReturnItemEntity = {
  id: string;
  orderItemId: string;
  productName: string;
  variantName: string | null;
  sku: string;
  unitPrice: number;
  purchasedQuantity: number;
  requestedQuantity: number;
  acceptedQuantity: number;
  condition: ReturnItemCondition;
  inspectionNote: string | null;
};

export type ReturnRequestEntity = {
  id: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  status: ReturnRequestStatus;
  reason: string;
  description: string | null;
  adminNote: string | null;
  returnTrackingCode: string | null;
  returnShippingProvider: string | null;
  approvedAt: Date | null;
  receivedAt: Date | null;
  inspectedAt: Date | null;
  completedAt: Date | null;
  items: ReturnItemEntity[];
  refunds: RefundEntity[];
  createdAt: Date;
  updatedAt: Date;
};