import { z } from "zod";

const menuFields = z.object({
  name: z.string().trim().min(1).max(100),
  location: z.string().trim().min(1).max(100),
  isActive: z.boolean().optional(),
});

export const createMenuSchema = menuFields;

export const updateMenuSchema = menuFields
  .partial()
  .refine((data) => Object.keys(data).length > 0);

const menuItemFields = z.object({
  title: z.string().trim().min(1).max(150),
  url: z.string().trim().min(1).max(2048),
  parentId: z.string().trim().min(1).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const createMenuItemSchema = menuItemFields;

export const updateMenuItemSchema = menuItemFields
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export type CreateMenuSchemaInput = z.infer<typeof createMenuSchema>;
export type UpdateMenuSchemaInput = z.infer<typeof updateMenuSchema>;
export type CreateMenuItemSchemaInput = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemSchemaInput = z.infer<typeof updateMenuItemSchema>;
