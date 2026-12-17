import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type {
  BannerRepository,
  CreateBannerInput,
  UpdateBannerInput,
} from "../../domain/repositories/banner.repository";

type MediaVerifier = {
  executeByUrl(mediaId: string, url: string): Promise<boolean>;
};

function bannerError(message: string, statusCode: number) {
  return new AppError({
    code:
      statusCode === 404 ? ERROR_CODES.NOT_FOUND : ERROR_CODES.VALIDATION_ERROR,
    message,
    statusCode,
  });
}

export class ManageBannersUseCase {
  constructor(
    private readonly repository: BannerRepository,
    private readonly mediaVerifier: MediaVerifier,
  ) {}

  syncScheduledStatuses(now = new Date()) {
    return this.repository.syncScheduledStatuses(now);
  }

  list(includeInactive = false) {
    return this.repository.findMany(includeInactive);
  }

  async getById(id: string) {
    const banner = await this.repository.findById(id);

    if (!banner) {
      throw bannerError("بنر موردنظر پیدا نشد.", 404);
    }

    return banner;
  }

  private validateDateRange(startsAt?: Date | null, endsAt?: Date | null) {
    if (startsAt && endsAt && endsAt < startsAt) {
      throw bannerError(
        "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.",
        400,
      );
    }
  }

  private async validateMedia(mediaId: string, image: string) {
    const isValid = await this.mediaVerifier.executeByUrl(mediaId, image);

    if (!isValid) {
      throw bannerError("تصویر انتخاب‌شده معتبر نیست.", 400);
    }
  }

  async create(input: CreateBannerInput) {
    this.validateDateRange(input.startsAt, input.endsAt);
    await this.validateMedia(input.mediaId, input.image);

    return this.repository.create(input);
  }

  async update(id: string, input: UpdateBannerInput) {
    const existing = await this.getById(id);

    const startsAt =
      input.startsAt !== undefined ? input.startsAt : existing.startsAt;

    const endsAt =
      input.endsAt !== undefined ? input.endsAt : existing.endsAt;

    const image = input.image ?? existing.image;

    this.validateDateRange(startsAt, endsAt);

    if (input.mediaId === null && existing.mediaId !== null) {
      throw bannerError("شناسه رسانه بنر موجود قابل حذف نیست.", 400);
    }

    if (image !== existing.image && !input.mediaId) {
      throw bannerError("برای تصویر جدید، شناسه رسانه معتبر الزامی است.", 400);
    }

    if (input.mediaId !== undefined && input.mediaId !== null) {
      await this.validateMedia(input.mediaId, image);
    }

    return this.repository.update(id, input);
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repository.delete(id);
  }
}

