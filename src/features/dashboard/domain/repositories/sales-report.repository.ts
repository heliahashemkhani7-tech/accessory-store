export type SalesReportInput = {
  from: Date;
  to: Date;
};

export type SalesReport = {
  period: {
    from: string;
    to: string;
  };
  summary: {
    grossSales: number;
    refunds: number;
    netSales: number;
    realSales: number;
    mockSales: number;
    ordersCount: number;
    successfulPayments: number;
    refundedPayments: number;
  };
  daily: Array<{
    date: string;
    realSales: number;
    mockSales: number;
    refunds: number;
    netSales: number;
  }>;
  orderStatuses: Array<{
    status: string;
    count: number;
  }>;
};

export interface SalesReportRepository {
  getSalesReport(input: SalesReportInput): Promise<SalesReport>;
}
