import type {
  RejectReturnRequestInput,
  ReturnRepository,
} from "../../domain/repositories/return.repository";

export class RejectReturnRequestUseCase {
  constructor(private readonly returnRepository: ReturnRepository) {}

  async execute(input: RejectReturnRequestInput) {
    return this.returnRepository.rejectRequest(input);
  }
}