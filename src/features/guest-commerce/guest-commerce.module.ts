import { MergeGuestCommerceUseCase } from "./application/use-cases/merge-guest-commerce.use-case";
import { PrismaGuestCommerceRepository } from "./infrastructure/repositories/prisma-guest-commerce.repository";

const guestCommerceRepository = new PrismaGuestCommerceRepository();

export const guestCommerceModule = {
  merge: new MergeGuestCommerceUseCase(guestCommerceRepository),
};