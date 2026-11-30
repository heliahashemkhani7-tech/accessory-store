import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type {
  BrandRepository,
  CreateBrandInput,
  UpdateBrandInput,
} from "../../domain/repositories/brand.repository";

function brandError(message: string, statusCode: number) {
  return new AppError({
    code: statusCode === 404 ? ERROR_CODES.NOT_FOUND : ERROR_CODES.CONFLICT,
    message,
    statusCode,
  });
}

export class ManageBrandsUseCase {
  constructor(private readonly repository: BrandRepository) {}

  list(includeInactive = false) {
    return this.repository.findMany(includeInactive);
  }

  async getById(id: string) {
    const brand = await this.repository.findById(id);
    if (!brand) throw brandError("Brand was not found.", 404);
    return brand;
  }

  private async validateCategories(categoryIds?: string[]) {
    if (!categoryIds?.length) return;

    const uniqueIds = [...new Set(categoryIds)];

    if (uniqueIds.length !== categoryIds.length) {
      throw brandError("Duplicate category IDs are not allowed.", 409);
    }

    if (!(await this.repository.categoriesExist(uniqueIds))) {
      throw brandError("One or more categories were not found.", 404);
    }
  }

  async create(input: CreateBrandInput) {
    if (await this.repository.slugExists(input.slug)) {
      throw brandError("A brand with this slug already exists.", 409);
    }

    await this.validateCategories(input.categoryIds);
    return this.repository.create(input);
  }

  async update(id: string, input: UpdateBrandInput) {
    const existing = await this.repository.findById(id);
    if (!existing) throw brandError("Brand was not found.", 404);

    if (input.slug && (await this.repository.slugExists(input.slug, id))) {
      throw brandError("A brand with this slug already exists.", 409);
    }

    await this.validateCategories(input.categoryIds);
    return this.repository.update(id, input);
  }

  async deactivate(id: string) {
    const existing = await this.repository.findById(id);
    if (!existing) throw brandError("Brand was not found.", 404);
    if (!existing.isActive) return existing;

    return this.repository.deactivate(id);
  }
}
