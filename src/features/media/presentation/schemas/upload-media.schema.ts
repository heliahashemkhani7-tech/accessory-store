import { z } from "zod";

export const uploadMediaSchema = z.object({
  fileName: z.string().min(1).max(255),
  mimeType: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ]),
  size: z.number().int().positive().max(5 * 1024 * 1024),
  folder: z.enum([
    "products",
    "banners",
    "content",
    "categories",
    "brands",
  ]).optional(),
});

export const deleteMediaSchema = z.object({
  fileId: z.string().min(1),
});