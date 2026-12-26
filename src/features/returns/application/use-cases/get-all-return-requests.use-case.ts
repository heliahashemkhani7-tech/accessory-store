import type { ReturnRepository } from "../../domain/repositories/return.repository";

export class GetAllReturnRequestsUseCase {
  constructor(
    private readonly returnRepository: ReturnRepository,
  ) {}

  async execute() {
    return this.returnRepository.findManyForAdmin();
  }
}