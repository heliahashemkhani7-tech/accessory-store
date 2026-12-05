import { ManageAttributesUseCase } from "./application/use-cases/manage-attributes.use-case";
import { PrismaAttributeRepository } from "./infrastructure/repositories/prisma-attribute.repository";

const repository = new PrismaAttributeRepository();

export const attributeModule = new ManageAttributesUseCase(repository);
