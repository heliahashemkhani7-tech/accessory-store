import type { PageEntity } from "../entities/page.entity";

export type CreatePageInput = {
  title: string;
  slug: string;
  content: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  isPublished?: boolean;
};

export type UpdatePageInput = Partial<CreatePageInput>;

export interface PageRepository {
  findMany(includeUnpublished?: boolean): Promise<PageEntity[]>;
  findById(id: string): Promise<PageEntity | null>;
  findBySlug(slug: string): Promise<PageEntity | null>;
  create(input: CreatePageInput): Promise<PageEntity>;
  update(id: string, input: UpdatePageInput): Promise<PageEntity>;
  delete(id: string): Promise<PageEntity>;
}
