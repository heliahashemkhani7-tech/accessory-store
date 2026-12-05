import { z } from "zod";

export const createOrderSchema = z.object({
    shippingMethodId: z.string().trim().min(1),
shippingFullName: z.string().trim().min(2).max(150),
  shippingPhone: z.string().trim().min(8).max(20),
  shippingProvince: z.string().trim().min(2).max(100),
  shippingCity: z.string().trim().min(2).max(100),
  shippingAddress: z.string().trim().min(5).max(2000),
  shippingPostalCode: z.string().trim().max(20).optional().nullable(),
  note: z.string().trim().max(2000).optional().nullable(),
  couponCode: z.string().trim().toUpperCase().min(3).max(50).optional().nullable(),
});

export const orderIdSchema = z.object({
  orderId: z.string().trim().min(1),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "CANCELLED",
    "REFUNDED",
  ]),
});

export const orderQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
    "REFUNDED",
  ]).optional(),
  search: z.string().trim().max(100).optional(),
});

export type CreateOrderSchemaInput = z.infer<typeof createOrderSchema>;