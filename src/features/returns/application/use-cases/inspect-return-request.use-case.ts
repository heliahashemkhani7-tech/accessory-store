import type {
  InspectReturnRequestInput,
  ReturnRepository,
} from "../../domain/repositories/return.repository";

export class InspectReturnRequestUseCase {
  constructor(private readonly returnRepository: ReturnRepository) {}

  async execute(input: InspectReturnRequestInput) {
    return this.returnRepository.inspectRequest(input);
  }
}