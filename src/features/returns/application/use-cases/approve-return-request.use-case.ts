import type {
  ApproveReturnRequestInput,
  ReturnRepository,
} from "../../domain/repositories/return.repository";

export class ApproveReturnRequestUseCase {
  constructor(private readonly returnRepository: ReturnRepository) {}

  async execute(input: ApproveReturnRequestInput) {
    return this.returnRepository.approveRequest(input);
  }
}