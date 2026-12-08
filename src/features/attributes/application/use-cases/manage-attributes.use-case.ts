import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type {
  AttributeRepository,
  CreateAttributeInput,
  UpdateAttributeInput,
  CreateAttributeValueInput,
  UpdateAttributeValueInput,
} from "../../domain/repositories/attribute.repository";

function attributeError(message: string, statusCode: number) {
  return new AppError({
    code:
      statusCode === 404
        ? ERROR_CODES.NOT_FOUND
        : statusCode === 400
          ? ERROR_CODES.VALIDATION_ERROR
          : ERROR_CODES.CONFLICT,
    message,
    statusCode,
  });
}

export class ManageAttributesUseCase {
  constructor(private readonly repository: AttributeRepository) {}

  list(publicOnly = false) {
    return this.repository.findMany(publicOnly);
  }

  async getById(id: string) {
    const attribute = await this.repository.findById(id);
    if (!attribute) throw attributeError("ویژگی موردنظر پیدا نشد.", 404);
    return attribute;
  }

  private async validateCategories(ids?: string[]) {
    if (ids === undefined) return;

    if (new Set(ids).size !== ids.length) {
      throw attributeError("شناسه دسته‌بندی‌ها نباید تکراری باشند.", 400);
    }

    if (!(await this.repository.categoriesExist(ids))) {
      throw attributeError("یک یا چند دسته‌بندی پیدا نشدند.", 404);
    }
  }

  async create(input: CreateAttributeInput) {
    if (await this.repository.slugExists(input.slug)) {
      throw attributeError("ویژگی با این اسلاگ قبلاً ثبت شده است.", 409);
    }

    await this.validateCategories(input.categoryIds);
    return this.repository.create(input);
  }

  async update(id: string, input: UpdateAttributeInput) {
    await this.getById(id);

    if (input.slug && (await this.repository.slugExists(input.slug, id))) {
      throw attributeError("ویژگی با این اسلاگ قبلاً ثبت شده است.", 409);
    }

    await this.validateCategories(input.categoryIds);
    return this.repository.update(id, input);
  }

  async delete(id: string) {
    await this.getById(id);

    if (await this.repository.hasUsedValues(id)) {
      throw attributeError(
        "این ویژگی قابل حذف نیست؛ زیرا مقادیر آن در تنوع محصولات استفاده شده‌اند.",
        409,
      );
    }

    await this.repository.delete(id);
  }

  async listValues(attributeId: string) {
    await this.getById(attributeId);
    return this.repository.findValues(attributeId);
  }

  async createValue(attributeId: string, input: CreateAttributeValueInput) {
    await this.getById(attributeId);

    if (await this.repository.valueSlugExists(attributeId, input.slug)) {
      throw attributeError("این اسلاگ قبلاً برای یکی از مقادیر این ویژگی ثبت شده است.", 409);
    }

    return this.repository.createValue(attributeId, input);
  }

  async updateValue(
    attributeId: string,
    valueId: string,
    input: UpdateAttributeValueInput,
  ) {
    await this.getById(attributeId);

    const existing = await this.repository.findValue(attributeId, valueId);
    if (!existing) throw attributeError("مقدار ویژگی موردنظر پیدا نشد.", 404);

    if (
      input.slug &&
      (await this.repository.valueSlugExists(attributeId, input.slug, valueId))
    ) {
      throw attributeError("این اسلاگ قبلاً برای یکی از مقادیر این ویژگی ثبت شده است.", 409);
    }

    return this.repository.updateValue(attributeId, valueId, input);
  }

  async deleteValue(attributeId: string, valueId: string) {
    await this.getById(attributeId);

    const existing = await this.repository.findValue(attributeId, valueId);
    if (!existing) throw attributeError("مقدار ویژگی موردنظر پیدا نشد.", 404);

    if (await this.repository.valueIsUsed(valueId)) {
      throw attributeError(
        "این مقدار قابل حذف نیست؛ زیرا در یکی از تنوع‌های محصول استفاده شده است.",
        409,
      );
    }

    await this.repository.deleteValue(attributeId, valueId);
  }
}
