import { prisma } from "@/shared/database/prisma";
import type {
  PageRepository,
  CreatePageInput,
  UpdatePageInput,
} from "../../domain/repositories/page.repository";
import type { PageEntity } from "../../domain/entities/page.entity";

export class PrismaPageRepository implements PageRepository {
  async findMany(includeUnpublished = false): Promise<PageEntity[]> {
    return prisma.page.findMany({
      where: includeUnpublished ? {} : { isPublished: true },
      orderBy: { updatedAt: "desc" },
    });
  }

  async findById(id: string): Promise<PageEntity | null> {
    return prisma.page.findUnique({ where: { id } });
  }

  async findBySlug(slug: string): Promise<PageEntity | null> {
    return prisma.page.findUnique({ where: { slug } });
  }

  async create(input: CreatePageInput): Promise<PageEntity> {
    return prisma.page.create({
      data: {
        title: input.title,
        slug: input.slug,
        content: input.content,
        metaTitle: input.metaTitle ?? null,
        metaDescription: input.metaDescription ?? null,
        isPublished: input.isPublished ?? false,
      },
    });
  }

  async update(id: string, input: UpdatePageInput): Promise<PageEntity> {
    return prisma.page.update({
      where: { id },
      data: input,
    });
  }

  async delete(id: string): Promise<PageEntity> {
    return prisma.page.delete({ where: { id } });
  }
}
