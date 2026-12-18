import { z } from "zod";

export const createShippingMethodSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).optional().nullable(),
  baseCost: z.number().int().min(0),
  isActive: z.boolean().default(true),
});

export const updateShippingMethodSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(1000).optional().nullable(),
  baseCost: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const createShipmentSchema = z.object({
  shippingMethodId: z.string().min(1).nullable().optional(),
  trackingCode: z.string().trim().max(100).optional().nullable(),
  note: z.string().trim().max(2000).optional().nullable(),
});

export const updateShipmentSchema = z.object({
  status: z.enum([
    "PENDING",
    "PREPARING",
    "SHIPPED",
    "DELIVERED",
    "RETURNED",
    "CANCELLED",
  ]),
  trackingCode: z.string().trim().max(100).optional().nullable(),
  note: z.string().trim().max(2000).optional().nullable(),
  reason: z.string().trim().max(500).optional().nullable(),
});

