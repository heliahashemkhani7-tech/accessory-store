import { z } from "zod";

export const createAddressSchema = z.object({
  title: z.string().trim().max(50).nullable().optional(),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(15),
  province: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(1000),
  postalCode: z.string().trim().max(20).nullable().optional(),
  isDefault: z.boolean().optional(),
});

export const updateAddressSchema = z
  .object({
    title: z.string().trim().max(50).nullable().optional(),
    fullName: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().min(8).max(15).optional(),
    province: z.string().trim().min(2).max(100).optional(),
    city: z.string().trim().min(2).max(100).optional(),
    address: z.string().trim().min(5).max(1000).optional(),
    postalCode: z.string().trim().max(20).nullable().optional(),
    isDefault: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided." },
  );

export const addressIdSchema = z.object({
  addressId: z.string().trim().min(1),
});

export type CreateAddressSchemaInput = z.infer<
  typeof createAddressSchema
>;

export type UpdateAddressSchemaInput = z.infer<
  typeof updateAddressSchema
>;