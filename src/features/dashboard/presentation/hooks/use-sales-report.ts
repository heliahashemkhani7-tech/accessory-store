"use client";

import { useQuery } from "@tanstack/react-query";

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

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export function useSalesReport(from: string, to: string) {
  return useQuery({
    queryKey: ["admin", "sales-report", from, to],
    queryFn: async () => {
      const params = new URLSearchParams({ from, to });
      const response = await fetch(
        `/api/admin/reports/sales?${params.toString()}`,
      );
      const result =
        (await response.json()) as ApiResponse<SalesReport>;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "دریافت گزارش فروش ناموفق بود.",
        );
      }

      return result.data;
    },
    enabled: Boolean(from && to && from < to),
  });
}
