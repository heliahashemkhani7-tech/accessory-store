import type { Media } from "@/generated/prisma/client";

export interface CreateMediaInput {
  uploadedById: string;
  fileName: string;
  storageKey: string;
  url: string;
  mimeType: string;
  size: number;
  alt?: string | null;
}

export interface MediaRepository {
  create(input: CreateMediaInput): Promise<Media>;
  findByStorageKey(storageKey: string): Promise<Media | null>;
  findByUrl(url: string): Promise<Media | null>;
  isInUse(storageKey: string, url: string): Promise<boolean>;
  deleteByStorageKey(storageKey: string): Promise<Media>;
}
