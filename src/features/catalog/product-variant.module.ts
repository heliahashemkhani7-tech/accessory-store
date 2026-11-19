import { PrismaProductVariantRepository } from "./infrastructure/repositories/prisma-product-variant.repository";

import { CreateVariantUseCase } from "./application/use-cases/create-variant.use-case";
import { GetVariantByIdUseCase } from "./application/use-cases/get-variant-by-id.use-case";
import { ListProductVariantsUseCase } from "./application/use-cases/list-product-variants.use-case";
import { UpdateVariantUseCase } from "./application/use-cases/update-variant.use-case";
import { DeleteVariantUseCase } from "./application/use-cases/delete-variant.use-case";

const repository = new PrismaProductVariantRepository();

export const productVariantModule = {
  create: new CreateVariantUseCase(repository),
  getById: new GetVariantByIdUseCase(repository),
  listByProduct: new ListProductVariantsUseCase(repository),
  update: new UpdateVariantUseCase(repository),
  delete: new DeleteVariantUseCase(repository),
};