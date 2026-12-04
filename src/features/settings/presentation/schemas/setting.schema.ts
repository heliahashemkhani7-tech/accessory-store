import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";

function isJsonValue(value: unknown): value is Prisma.InputJsonValue {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return true;
  }

  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  if (Array.isArray(value)) {
    return value.every(isJsonValue);
  }

  if (typeof value === "object") {
    return Object.values(value).every(isJsonValue);
  }

  return false;
}

const jsonValueSchema = z.custom<Prisma.InputJsonValue>(
  (value) => value !== null && isJsonValue(value),
  { message: "مقدار تنظیمات باید یک مقدار معتبر JSON باشد." },
);

export const upsertSettingSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(
      /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/,
      "کلید تنظیمات معتبر نیست.",
    ),
  value: jsonValueSchema,
  description: z.string().max(1000).nullable().optional(),
}).strict();

export const updateSettingsSchema = z.object({
  settings: z.array(upsertSettingSchema).min(1).max(100),
}).strict();

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;