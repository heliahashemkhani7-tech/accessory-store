import type {
  CreateReturnRequestInput,
  ReturnRepository,
} from "../../domain/repositories/return.repository";

export class CreateReturnRequestUseCase {
  constructor(
    private readonly returnRepository: ReturnRepository,
  ) {}

  async execute(input: CreateReturnRequestInput) {
    return this.returnRepository.createRequest(input);
  }
}