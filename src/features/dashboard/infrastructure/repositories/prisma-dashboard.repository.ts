import { prisma } from "@/shared/database/prisma";
import { inventoryModule } from "@/features/inventory/inventory.module";
import type {
  DashboardOverview,
  DashboardRepository,
} from "../../domain/repositories/dashboard.repository";

export class PrismaDashboardRepository implements DashboardRepository {
  async getOverview(): Promise<DashboardOverview> {
    const [
      totalOrders,
      pendingOrders,
      totalCustomers,
      realPayments,
      mockPayments,
      recentOrders,
      lowStock,
    ] = await Promise.all([
      prisma.order.count(),

      prisma.order.count({
        where: { status: "PENDING" },
      }),

      prisma.user.count({
        where: { role: "CUSTOMER" },
      }),

      prisma.payment.aggregate({
        where: {
          status: "SUCCESS",
          provider: { not: "MOCK" },
        },
        _sum: { amount: true },
        _count: { _all: true },
      }),

      prisma.payment.aggregate({
        where: {
          status: "SUCCESS",
          provider: "MOCK",
        },
        _sum: { amount: true },
        _count: { _all: true },
      }),

      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          total: true,
          status: true,
          createdAt: true,
          user: {
            select: {
              name: true,
            },
          },
        },
      }),

      inventoryModule.listInventories.execute({
        lowStockOnly: true,
        page: 1,
        limit: 5,
      }),
    ]);

    return {
      metrics: {
        totalOrders,
        pendingOrders,
        totalCustomers,
        realSales: Number(realPayments._sum.amount ?? 0),
        mockSales: Number(mockPayments._sum.amount ?? 0),
        successfulRealPayments: realPayments._count._all,
        successfulMockPayments: mockPayments._count._all,
      },

      recentOrders: recentOrders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.user.name || "مشتری",
        total: Number(order.total),
        status: order.status,
        createdAt: order.createdAt,
      })),

      lowStock: {
        total: lowStock.total,
        items: lowStock.items.map((item) => ({
          variantId: item.variantId,
          productName: item.productName,
          variantName: item.variantName,
          sku: item.sku,
          availableQuantity: item.availableQuantity,
          lowStockThreshold: item.lowStockThreshold,
        })),
      },
    };
  }
}