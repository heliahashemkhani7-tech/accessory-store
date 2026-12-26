import type {
  SubmitReturnShipmentInput,
  ReturnRepository,
} from "../../domain/repositories/return.repository";

export class SubmitReturnShipmentUseCase {
  constructor(private readonly returnRepository: ReturnRepository) {}

  async execute(input: SubmitReturnShipmentInput) {
    return this.returnRepository.submitReturnShipment(input);
  }
}
