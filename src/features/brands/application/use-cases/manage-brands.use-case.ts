import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type {
  BrandRepository,
  CreateBrandInput,
  UpdateBrandInput,
} from "../../domain/repositories/brand.repository";

type MediaVerifier = {
  executeByUrl(mediaId: string, url: string): Promise<boolean>;
};

function brandError(message: string, statusCode: number) {
  return new AppError({
    code: statusCode === 404 ? ERROR_CODES.NOT_FOUND : ERROR_CODES.CONFLICT,
    message,
    statusCode,
  });
}

export class ManageBrandsUseCase {
  constructor(
    private readonly repository: BrandRepository,
    private readonly mediaVerifier: MediaVerifier,
  ) {}

  list(includeInactive = false) {
    return this.repository.findMany(includeInactive);
  }

  async getById(id: string) {
    const brand = await this.repository.findById(id);
    if (!brand) throw brandError("برند موردنظر پیدا نشد.", 404);
    return brand;
  }

  private async validateMedia(mediaId: string, logo: string) {
    const isValid = await this.mediaVerifier.executeByUrl(mediaId, logo);

    if (!isValid) {
      throw brandError("رسانه لوگوی برند معتبر نیست.", 400);
    }
  }

  private async validateCategories(categoryIds?: string[]) {
    if (!categoryIds?.length) return;

    const uniqueIds = [...new Set(categoryIds)];

    if (uniqueIds.length !== categoryIds.length) {
      throw brandError("دسته‌بندی‌های انتخاب‌شده نباید تکراری باشند.", 409);
    }

    if (!(await this.repository.categoriesExist(uniqueIds))) {
      throw brandError("یک یا چند دسته‌بندی پیدا نشدند.", 404);
    }
  }

  async create(input: CreateBrandInput) {
    if (input.logo && !input.mediaId) {
      throw brandError("برای لوگوی برند، شناسه رسانه معتبر الزامی است.", 400);
    }

    if (input.logo && input.mediaId) {
      await this.validateMedia(input.mediaId, input.logo);
    }

    if (input.mediaId && !input.logo) {
      throw brandError("شناسه رسانه برند بدون آدرس لوگو معتبر نیست.", 400);
    }

    if (await this.repository.slugExists(input.slug)) {
      throw brandError("برندی با این اسلاگ قبلاً ثبت شده است.", 409);
    }

    await this.validateCategories(input.categoryIds);
    return this.repository.create(input);
  }

  async update(id: string, input: UpdateBrandInput) {
    const existing = await this.repository.findById(id);
    if (!existing) throw brandError("برند موردنظر پیدا نشد.", 404);

    if (input.slug && (await this.repository.slugExists(input.slug, id))) {
      throw brandError("برندی با این اسلاگ قبلاً ثبت شده است.", 409);
    }

    await this.validateCategories(input.categoryIds);

    const logo = input.logo !== undefined ? input.logo : existing.logo;
    let mediaId = input.mediaId;

    if (input.logo === null) {
      mediaId = null;
    } else if (input.mediaId === undefined && input.logo !== undefined) {
      mediaId = existing.mediaId;
    }

    if (logo !== existing.logo && logo !== null && !mediaId) {
      throw brandError(
        "برای ثبت لوگوی جدید، شناسه رسانه معتبر الزامی است.",
        400,
      );
    }

    if (mediaId === null && logo !== null) {
      throw brandError(
        "شناسه رسانه را نمی‌توان تا زمانی که لوگو وجود دارد پاک کرد.",
        400,
      );
    }

    if (mediaId) {
      if (!logo) {
        throw brandError("شناسه رسانه برند به آدرس لوگو نیاز دارد.", 400);
      }

      await this.validateMedia(mediaId, logo);
    }

    return this.repository.update(id, {
      ...input,
      ...(mediaId !== undefined ? { mediaId } : {}),
    });
  }

  async deactivate(id: string) {
    const existing = await this.repository.findById(id);
    if (!existing) throw brandError("برند موردنظر پیدا نشد.", 404);
    if (!existing.isActive) return existing;

    return this.repository.deactivate(id);
  }
}
