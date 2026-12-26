import type { ReturnRepository } from "../../domain/repositories/return.repository";

export class GetMyReturnRequestsUseCase {
  constructor(
    private readonly returnRepository: ReturnRepository,
  ) {}

  async execute(userId: string) {
    return this.returnRepository.findManyByUser(userId);
  }
}