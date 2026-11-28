import { z } from "zod";

export const startPaymentSchema = z.object({
  orderId: z.string().trim().min(1, "شناسه سفارش الزامی است."),
});

export const completeMockPaymentSchema = z.object({
  outcome: z.enum(["SUCCESS", "FAILED"]),
});

export type StartPaymentSchema = z.infer<typeof startPaymentSchema>;
export type CompleteMockPaymentSchema = z.infer<
  typeof completeMockPaymentSchema
>;