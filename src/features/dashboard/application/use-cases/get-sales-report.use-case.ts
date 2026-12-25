import type {
  SalesReportInput,
  SalesReportRepository,
} from "../../domain/repositories/sales-report.repository";

export class GetSalesReportUseCase {
  constructor(
    private readonly salesReportRepository: SalesReportRepository,
  ) {}

  execute(input: SalesReportInput) {
    return this.salesReportRepository.getSalesReport(input);
  }
}
