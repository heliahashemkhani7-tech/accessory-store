import type {
  RecordRefundResultInput,
  ReturnRepository,
} from "../../domain/repositories/return.repository";

export class RecordRefundResultUseCase {
  constructor(private readonly returnRepository: ReturnRepository) {}

  async execute(input: RecordRefundResultInput) {
    return this.returnRepository.recordRefundResult(input);
  }
}