import { z } from "zod";

export const startPaymentSchema = z.object({
  orderId: z
    .string({ error: "شناسه سفارش معتبر نیست." })
    .trim()
    .min(1, { error: "شناسه سفارش الزامی است." }),
});

export const completeMockPaymentSchema = z.object({
  outcome: z.enum(["SUCCESS", "FAILED"], {
    error: "نتیجه پرداخت معتبر نیست.",
  }),
});

export type StartPaymentSchema = z.infer<typeof startPaymentSchema>;
export type CompleteMockPaymentSchema = z.infer<
  typeof completeMockPaymentSchema
>;