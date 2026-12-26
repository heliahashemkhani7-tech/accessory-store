import type {
  ReceiveReturnRequestInput,
  ReturnRepository,
} from "../../domain/repositories/return.repository";

export class ReceiveReturnRequestUseCase {
  constructor(private readonly returnRepository: ReturnRepository) {}

  async execute(input: ReceiveReturnRequestInput) {
    return this.returnRepository.receiveRequest(input);
  }
}