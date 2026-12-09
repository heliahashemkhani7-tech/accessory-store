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
  isInUse(media: Pick<Media, "id" | "storageKey" | "url">): Promise<boolean>;
  deleteByStorageKey(storageKey: string): Promise<Media>;
}
