import { z } from "zod";

export const notificationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  unreadOnly: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
}).strict();

export const updateNotificationPreferencesSchema = z.object({
  orderUpdates: z.boolean().optional(),
  paymentUpdates: z.boolean().optional(),
  shippingUpdates: z.boolean().optional(),
  promotions: z.boolean().optional(),
  stockUpdates: z.boolean().optional(),
}).strict().refine(
  (value) => Object.values(value).some((item) => item !== undefined),
  { message: "حداقل یک تنظیم باید ارسال شود." },
);

export const createSystemNotificationSchema = z.object({
  title: z.string().trim().min(3).max(100),
  message: z.string().trim().min(5).max(2000),
  includeAdmins: z.boolean().default(false),
}).strict();

export type NotificationQueryInput = z.infer<
  typeof notificationQuerySchema
>;

export type UpdateNotificationPreferencesInput = z.infer<
  typeof updateNotificationPreferencesSchema
>;