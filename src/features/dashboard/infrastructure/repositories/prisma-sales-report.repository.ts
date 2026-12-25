import { prisma } from "@/shared/database/prisma";
import type {
  SalesReport,
  SalesReportInput,
  SalesReportRepository,
} from "../../domain/repositories/sales-report.repository";

const orderStatusLabels: Record<string, string> = {
  PENDING: "در انتظار پرداخت",
  CONFIRMED: "تأیید شده",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
  REFUNDED: "مرجوع شده",
};

function dateKey(value: Date) {
  return value.toISOString().slice(0, 10);
}

function createDailyRows(from: Date, to: Date) {
  const rows: SalesReport["daily"] = [];
  const cursor = new Date(from);

  while (cursor < to) {
    rows.push({
      date: dateKey(cursor),
      realSales: 0,
      mockSales: 0,
      refunds: 0,
      netSales: 0,
    });

    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return rows;
}

export class PrismaSalesReportRepository
  implements SalesReportRepository
{
  async getSalesReport(input: SalesReportInput): Promise<SalesReport> {
    const { from, to } = input;

    const [payments, refundTransactions, orders, ordersCount] =
      await Promise.all([
        prisma.payment.findMany({
          where: {
            paidAt: {
              gte: from,
              lt: to,
            },
            status: {
              in: ["SUCCESS", "REFUNDED"],
            },
          },
          select: {
            amount: true,
            provider: true,
            status: true,
            paidAt: true,
          },
        }),

        prisma.paymentTransaction.findMany({
          where: {
            status: "REFUNDED",
            createdAt: {
              gte: from,
              lt: to,
            },
          },
          select: {
            amount: true,
            payment: {
              select: {
                provider: true,
              },
            },
            createdAt: true,
          },
        }),

        prisma.order.groupBy({
          by: ["status"],
          where: {
            createdAt: {
              gte: from,
              lt: to,
            },
          },
          _count: {
            _all: true,
          },
        }),

        prisma.order.count({
          where: {
            createdAt: {
              gte: from,
              lt: to,
            },
          },
        }),
      ]);

    const daily = createDailyRows(from, to);
    const dailyByDate = new Map(
      daily.map((item) => [item.date, item]),
    );

    let realSales = 0;
    let mockSales = 0;
    let successfulPayments = 0;
    let refundedPayments = 0;

    for (const payment of payments) {
      if (!payment.paidAt) continue;

      const amount = Number(payment.amount);
      const isMock = payment.provider === "MOCK";

      if (isMock) {
        mockSales += amount;
      } else {
        realSales += amount;
      }

      if (payment.status === "SUCCESS") {
        successfulPayments += 1;
      } else {
        refundedPayments += 1;
      }

      const row = dailyByDate.get(dateKey(payment.paidAt));

      if (row) {
        if (isMock) {
          row.mockSales += amount;
        } else {
          row.realSales += amount;
        }
      }
    }

    let refunds = 0;

    for (const transaction of refundTransactions) {
      const amount = Number(transaction.amount);
      refunds += amount;

      const row = dailyByDate.get(dateKey(transaction.createdAt));

      if (row) {
        row.refunds += amount;
      }
    }

    for (const row of daily) {
      row.netSales =
        row.realSales + row.mockSales - row.refunds;
    }

    const grossSales = realSales + mockSales;

    return {
      period: {
        from: from.toISOString(),
        to: new Date(to.getTime() - 1).toISOString(),
      },
      summary: {
        grossSales,
        refunds,
        netSales: grossSales - refunds,
        realSales,
        mockSales,
        ordersCount,
        successfulPayments,
        refundedPayments,
      },
      daily,
      orderStatuses: orders.map((item) => ({
        status: orderStatusLabels[item.status] ?? item.status,
        count: item._count._all,
      })),
    };
  }
}
