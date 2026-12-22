export type DashboardRecentOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  total: number;
  status: string;
  createdAt: Date;
};

export type DashboardOverview = {
  metrics: {
    totalOrders: number;
    pendingOrders: number;
    totalCustomers: number;
    realSales: number;
    mockSales: number;
    successfulRealPayments: number;
    successfulMockPayments: number;
  };
  recentOrders: DashboardRecentOrder[];
  lowStock: {
    total: number;
    items: Array<{
      variantId: string;
      productName: string;
      variantName: string | null;
      sku: string;
      availableQuantity: number;
      lowStockThreshold: number;
    }>;
  };
};

export interface DashboardRepository {
  getOverview(): Promise<DashboardOverview>;
}