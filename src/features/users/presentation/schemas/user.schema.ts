import { z } from "zod";

export const userFiltersSchema = z.object({
  search: z.string().trim().max(150).optional(),
  role: z.enum(["CUSTOMER", "ADMIN"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const changeUserRoleSchema = z.object({
  role: z.enum(["CUSTOMER", "ADMIN"]),
});

export type UserFiltersSchemaInput = z.infer<typeof userFiltersSchema>;
export type ChangeUserRoleSchemaInput = z.infer<
  typeof changeUserRoleSchema
>;