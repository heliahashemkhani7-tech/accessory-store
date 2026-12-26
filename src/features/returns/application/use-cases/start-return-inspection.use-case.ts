import type {
  StartReturnInspectionInput,
  ReturnRepository,
} from "../../domain/repositories/return.repository";

export class StartReturnInspectionUseCase {
  constructor(private readonly returnRepository: ReturnRepository) {}

  async execute(input: StartReturnInspectionInput) {
    return this.returnRepository.startInspection(input);
  }
}