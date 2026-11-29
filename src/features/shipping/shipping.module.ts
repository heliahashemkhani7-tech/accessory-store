import { PrismaShippingRepository } from "./infrastructure/repositories/prisma-shipping.repository";
import { ManageShippingUseCase } from "./application/use-cases/manage-shipping.use-case";

const shippingRepository = new PrismaShippingRepository();

export const shippingModule = new ManageShippingUseCase(shippingRepository);