import { z } from "zod";

export const recordRefundResultSchema = z.object({
  status: z.enum(["SUCCEEDED", "FAILED"]),
  providerReference: z.string().trim().max(200).nullable().optional(),
  note: z.string().trim().max(2000).nullable().optional(),
}).strict();
export const returnRequestIdSchema = z.object({
  returnRequestId: z.string().trim().min(1).max(128),
});

export const rejectReturnRequestSchema = z.object({
  adminNote: z.string().trim().min(3).max(2000),
}).strict();

export const approveReturnRequestSchema = z.object({
  adminNote: z.string().trim().max(2000).nullable().optional(),
  returnShippingProvider: z.string().trim().max(200).nullable().optional(),
}).strict();

export const receiveReturnSchema = z.object({
  adminNote: z.string().trim().max(2000).nullable().optional(),
}).strict();

export const startReturnInspectionSchema = z.object({
  adminNote: z.string().trim().max(2000).nullable().optional(),
}).strict();
export const inspectReturnSchema = z.object({
  adminNote: z.string().trim().max(2000).nullable().optional(),
  items: z.array(
    z.object({
      returnItemId: z.string().trim().min(1).max(128),
      acceptedQuantity: z.number().int().min(0).max(1000),
      condition: z.enum([
        "SELLABLE",
        "DAMAGED",
        "WRONG_ITEM",
        "INCOMPLETE",
      ]),
      inspectionNote: z.string().trim().max(2000).nullable().optional(),
    }).strict(),
  ).min(1).max(50),
}).strict();

export type ApproveReturnRequestInput = z.infer<
  typeof approveReturnRequestSchema
>;

export type RejectReturnRequestInput = z.infer<
  typeof rejectReturnRequestSchema
>;

export type ReceiveReturnInput = z.infer<
  typeof receiveReturnSchema
>;

export type InspectReturnInput = z.infer<
  typeof inspectReturnSchema
>;