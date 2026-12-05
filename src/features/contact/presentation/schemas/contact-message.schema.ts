import { z } from "zod";

export const contactMessageStatusSchema = z.enum([
  "NEW",
  "IN_PROGRESS",
  "ANSWERED",
  "CLOSED",
]);

export const createContactMessageSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().toLowerCase().email().max(254),
    phone: z.string().trim().max(30).nullable().optional(),
    subject: z.string().trim().min(1).max(150),
    message: z.string().trim().min(10).max(10000),
  })
  .strict();

export const updateContactMessageSchema = z
  .object({
    status: contactMessageStatusSchema.optional(),
    adminNote: z.string().trim().max(5000).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0);

export type CreateContactMessageSchemaInput = z.infer<
  typeof createContactMessageSchema
>;

export type UpdateContactMessageSchemaInput = z.infer<
  typeof updateContactMessageSchema
>;