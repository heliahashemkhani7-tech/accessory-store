import type { ReturnRequestEntity } from "../entities/return-request.entity";

export type CreateReturnRequestInput = {
  orderId: string;
  userId: string;
  reason: string;
  description?: string | null;
  items: Array<{
    orderItemId: string;
    quantity: number;
  }>;
};

export type SubmitReturnShipmentInput = {
  returnRequestId: string;
  userId: string;
  returnTrackingCode: string;
};
export type ApproveReturnRequestInput = {
  returnRequestId: string;
  adminNote?: string | null;
  returnShippingProvider?: string | null;
};

export type RejectReturnRequestInput = {
  returnRequestId: string;
  adminNote: string;
};

export type ReceiveReturnRequestInput = {
  returnRequestId: string;
  adminNote?: string | null;
};

export type StartReturnInspectionInput = {
  returnRequestId: string;
  adminNote?: string | null;
};

export type InspectReturnItemInput = {
  returnItemId: string;
  acceptedQuantity: number;
  condition: "SELLABLE" | "DAMAGED" | "WRONG_ITEM" | "INCOMPLETE";
  inspectionNote?: string | null;
};

export type InspectReturnRequestInput = {
  returnRequestId: string;
  adminNote?: string | null;
  items: InspectReturnItemInput[];
};

export type RecordRefundResultInput = {
  returnRequestId: string;
  refundId: string;
  status: "SUCCEEDED" | "FAILED";
  providerReference?: string | null;
  note?: string | null;
};
export interface ReturnRepository {
  createRequest(
    input: CreateReturnRequestInput,
  ): Promise<ReturnRequestEntity>;

  findManyByUser(
    userId: string,
  ): Promise<ReturnRequestEntity[]>;

  findManyForAdmin(): Promise<ReturnRequestEntity[]>;

  approveRequest(
    input: ApproveReturnRequestInput,
  ): Promise<ReturnRequestEntity>;

  rejectRequest(
    input: RejectReturnRequestInput,
  ): Promise<ReturnRequestEntity>;

  submitReturnShipment(
    input: SubmitReturnShipmentInput,
  ): Promise<ReturnRequestEntity>;
  receiveRequest(
    input: ReceiveReturnRequestInput,
  ): Promise<ReturnRequestEntity>;

  startInspection(
    input: StartReturnInspectionInput,
  ): Promise<ReturnRequestEntity>;

  inspectRequest(
    input: InspectReturnRequestInput,
  ): Promise<ReturnRequestEntity>;

  recordRefundResult(
    input: RecordRefundResultInput,
  ): Promise<ReturnRequestEntity>;
}