import type { DashboardRepository } from "../../domain/repositories/dashboard.repository";

export class GetDashboardOverviewUseCase {
  constructor(
    private readonly dashboardRepository: DashboardRepository,
  ) {}

  execute() {
    return this.dashboardRepository.getOverview();
  }
}