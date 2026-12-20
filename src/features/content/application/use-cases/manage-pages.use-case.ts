import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES, type ErrorCode } from "@/shared/errors/error-codes";
import type {
  CreatePageInput,
  PageRepository,
  UpdatePageInput,
} from "../../domain/repositories/page.repository";

function pageError(
  message: string,
  statusCode: number,
  code: ErrorCode = statusCode === 404
    ? ERROR_CODES.NOT_FOUND
    : ERROR_CODES.VALIDATION_ERROR,
) {
  return new AppError({ code, message, statusCode });
}

export class ManagePagesUseCase {
  constructor(private readonly repository: PageRepository) {}

  list(includeUnpublished = false) {
    return this.repository.findMany(includeUnpublished);
  }

  async getById(id: string) {
    const page = await this.repository.findById(id);

    if (!page) {
      throw pageError("صفحه موردنظر پیدا نشد.", 404);
    }

    return page;
  }

  async getPublishedBySlug(slug: string) {
    const page = await this.repository.findBySlug(slug);

    if (!page || !page.isPublished) {
      throw pageError("صفحه موردنظر پیدا نشد.", 404);
    }

    return page;
  }

  private async ensureSlugAvailable(slug: string, excludeId?: string) {
    const existing = await this.repository.findBySlug(slug);

    if (existing && existing.id !== excludeId) {
      throw pageError(
        "صفحه‌ای با این شناسه متنی از قبل وجود دارد.",
        409,
        ERROR_CODES.CONFLICT,
      );
    }
  }

  async create(input: CreatePageInput) {
    await this.ensureSlugAvailable(input.slug);
    return this.repository.create(input);
  }

  async update(id: string, input: UpdatePageInput) {
    await this.getById(id);

    if (input.slug !== undefined) {
      await this.ensureSlugAvailable(input.slug, id);
    }

    return this.repository.update(id, input);
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repository.delete(id);
  }
}
