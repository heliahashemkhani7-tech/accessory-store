import { z } from "zod";

export const createReturnRequestSchema = z.object({
  orderId: z.string().trim().min(1).max(128),

  reason: z.string().trim().min(3).max(1000),

  description: z.string().trim().max(2000).nullable().optional(),

  items: z.array(
    z.object({
      orderItemId: z.string().trim().min(1).max(128),
      quantity: z.number().int().min(1).max(1000),
    }),
  )
    .min(1)
    .max(50),
}).strict();

export type CreateReturnRequestSchemaInput = z.infer<
  typeof createReturnRequestSchema
>;
export const submitReturnShipmentSchema = z.object({
  returnTrackingCode: z.string().trim().min(3).max(200),
}).strict();
