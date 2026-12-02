import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type {
  BannerRepository,
  CreateBannerInput,
  UpdateBannerInput,
} from "../../domain/repositories/banner.repository";

function bannerError(message: string, statusCode: number) {
  return new AppError({
    code:
      statusCode === 404 ? ERROR_CODES.NOT_FOUND : ERROR_CODES.VALIDATION_ERROR,
    message,
    statusCode,
  });
}

export class ManageBannersUseCase {
  constructor(private readonly repository: BannerRepository) {}

  list(includeInactive = false) {
    return this.repository.findMany(includeInactive);
  }

  async getById(id: string) {
    const banner = await this.repository.findById(id);

    if (!banner) {
      throw bannerError("Banner was not found.", 404);
    }

    return banner;
  }

  private validateDateRange(startsAt?: Date | null, endsAt?: Date | null) {
    if (startsAt && endsAt && endsAt < startsAt) {
      throw bannerError(
        "The banner end date cannot be earlier than its start date.",
        400,
      );
    }
  }

  async create(input: CreateBannerInput) {
    this.validateDateRange(input.startsAt, input.endsAt);
    return this.repository.create(input);
  }

  async update(id: string, input: UpdateBannerInput) {
    const existing = await this.getById(id);

    const startsAt =
      input.startsAt !== undefined ? input.startsAt : existing.startsAt;

    const endsAt =
      input.endsAt !== undefined ? input.endsAt : existing.endsAt;

    this.validateDateRange(startsAt, endsAt);

    return this.repository.update(id, input);
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repository.delete(id);
  }
}
