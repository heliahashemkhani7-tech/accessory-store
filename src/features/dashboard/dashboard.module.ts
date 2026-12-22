import { GetDashboardOverviewUseCase } from "./application/use-cases/get-dashboard-overview.use-case";
import { PrismaDashboardRepository } from "./infrastructure/repositories/prisma-dashboard.repository";

const dashboardRepository = new PrismaDashboardRepository();

export const dashboardModule = {
  getOverview: new GetDashboardOverviewUseCase(dashboardRepository),
};