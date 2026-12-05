import { z } from "zod";

export const inventoryVariantIdSchema = z.object({
  variantId: z.string().min(1),
});

export const inventoryChangeSchema = z.object({
  quantity: z.coerce.number().int().positive(),
  note: z.string().trim().max(2000).nullable().optional(),
  referenceId: z.string().trim().max(191).nullable().optional(),
});

export const inventoryAdjustmentSchema = z.object({
  newQuantity: z.coerce.number().int().min(0),
  note: z.string().trim().max(2000).nullable().optional(),
  referenceId: z.string().trim().max(191).nullable().optional(),
});

export const inventoryFiltersSchema = z.object({
  search: z.string().trim().optional(),
  lowStockOnly: z.enum(["true", "false"]).optional().transform(
    (value) => value === "true",
  ),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const updateLowStockThresholdSchema = z.object({
  threshold: z.coerce.number().int().min(0),
});

export type InventoryChangeSchemaInput = z.infer<
  typeof inventoryChangeSchema
>;
export type InventoryAdjustmentSchemaInput = z.infer<
  typeof inventoryAdjustmentSchema
>;