import type { MergeGuestCommerceInput } from "../../presentation/schemas/merge-guest-commerce.schema";
import { PrismaGuestCommerceRepository } from "../../infrastructure/repositories/prisma-guest-commerce.repository";

export class MergeGuestCommerceUseCase {
  constructor(
    private readonly guestCommerceRepository: PrismaGuestCommerceRepository,
  ) {}

  execute(userId: string, input: MergeGuestCommerceInput) {
    return this.guestCommerceRepository.merge(userId, input);
  }
}