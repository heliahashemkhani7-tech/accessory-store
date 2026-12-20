import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type {
  CategoryRepository,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../../domain/repositories/category.repository";

type MediaVerifier = {
  executeByUrl(mediaId: string, url: string): Promise<boolean>;
};

function categoryError(message: string, statusCode: number) {
  return new AppError({
    code: statusCode === 404 ? ERROR_CODES.NOT_FOUND : ERROR_CODES.CONFLICT,
    message,
    statusCode,
  });
}

export class ManageCategoriesUseCase {
  constructor(
    private readonly repository: CategoryRepository,
    private readonly mediaVerifier: MediaVerifier,
  ) {}

  list(includeInactive = false) {
    return this.repository.findMany(includeInactive);
  }

  async getById(id: string) {
    const category = await this.repository.findById(id);
    if (!category) throw categoryError("دسته‌بندی موردنظر پیدا نشد.", 404);
    return category;
  }

  private async validateMedia(mediaId: string, image: string) {
    const isValid = await this.mediaVerifier.executeByUrl(mediaId, image);

    if (!isValid) {
      throw categoryError("رسانه انتخاب‌شده برای تصویر دسته‌بندی معتبر نیست.", 400);
    }
  }

  async create(input: CreateCategoryInput) {
    if (input.image && !input.mediaId) {
      throw categoryError("برای تصویر دسته‌بندی، شناسه رسانه معتبر الزامی است.", 400);
    }

    if (input.image && input.mediaId) {
      await this.validateMedia(input.mediaId, input.image);
    }

    if (input.mediaId && !input.image) {
      throw categoryError("برای شناسه رسانه دسته‌بندی، نشانی تصویر الزامی است.", 400);
    }

    if (await this.repository.slugExists(input.slug)) {
      throw categoryError("دسته‌بندی دیگری با این نشانی متنی وجود دارد.", 409);
    }

    if (input.parentId) {
      const parent = await this.repository.findById(input.parentId);
      if (!parent) throw categoryError("دسته‌بندی والد موردنظر پیدا نشد.", 404);

      const parentDepth = await this.repository.getParentDepth(input.parentId);
      if (parentDepth >= 3) {
        throw categoryError(
          "ساختار دسته‌بندی نمی‌تواند بیشتر از سه سطح داشته باشد.",
          409,
        );
      }
    }

    return this.repository.create(input);
  }

  async update(id: string, input: UpdateCategoryInput) {
    const existing = await this.repository.findById(id);
    if (!existing) throw categoryError("دسته‌بندی موردنظر پیدا نشد.", 404);

    if (input.slug && (await this.repository.slugExists(input.slug, id))) {
      throw categoryError("دسته‌بندی دیگری با این نشانی متنی وجود دارد.", 409);
    }

    if (input.parentId !== undefined) {
      let newParentDepth = 0;

      if (input.parentId !== null) {
        if (input.parentId === id) {
          throw categoryError("یک دسته‌بندی نمی‌تواند والد خودش باشد.", 409);
        }

        const parent = await this.repository.findById(input.parentId);
        if (!parent) {
          throw categoryError("دسته‌بندی والد موردنظر پیدا نشد.", 404);
        }

        if (await this.repository.wouldCreateCycle(id, input.parentId)) {
          throw categoryError(
            "این انتخاب باعث ایجاد چرخه در ساختار دسته‌بندی می‌شود.",
            409,
          );
        }

        newParentDepth = await this.repository.getParentDepth(input.parentId);
      }

      const subtreeHeight = await this.repository.getSubtreeHeight(id);
      const resultingDepth = newParentDepth + 1 + subtreeHeight;

      if (resultingDepth > 3) {
        throw categoryError(
          "ساختار دسته‌بندی نمی‌تواند بیشتر از سه سطح داشته باشد.",
          409,
        );
      }
    }

    const image = input.image !== undefined ? input.image : existing.image;
    let mediaId = input.mediaId;

    if (input.image === null) {
      mediaId = null;
    } else if (input.mediaId === undefined && input.image !== undefined) {
      mediaId = existing.mediaId;
    }

    if (image !== existing.image && image !== null && !mediaId) {
      throw categoryError(
        "برای تصویر جدید دسته‌بندی، شناسه رسانه معتبر الزامی است.",
        400,
      );
    }

    if (mediaId === null && image !== null) {
      throw categoryError(
        "تا زمانی که تصویر دسته‌بندی وجود دارد، شناسه رسانه آن را نمی‌توان حذف کرد.",
        400,
      );
    }

    if (mediaId) {
      if (!image) {
        throw categoryError("برای شناسه رسانه دسته‌بندی، نشانی تصویر الزامی است.", 400);
      }

      await this.validateMedia(mediaId, image);
    }

    return this.repository.update(id, {
      ...input,
      ...(mediaId !== undefined ? { mediaId } : {}),
    });
  }

  async deactivate(id: string) {
    const existing = await this.repository.findById(id);
    if (!existing) throw categoryError("دسته‌بندی موردنظر پیدا نشد.", 404);
    if (!existing.isActive) return existing;
    return this.repository.deactivate(id);
  }
}
