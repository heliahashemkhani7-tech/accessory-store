import { prisma } from "@/shared/database/prisma";
import type {
  UserDetails,
  UserListItem,
  UserProfile,
  UserRole,
} from "../../domain/entities/user.entity";
import type {
  UserFilters,
  UserRepository,
} from "../../domain/repositories/user.repository";

export class PrismaUserRepository implements UserRepository {
  async findMany(filters: UserFilters) {
    const { search, role, page, limit } = filters;

    const where = {
      ...(role && { role }),
      ...(search && {
        OR: [
          { name: { contains: search } },
          { email: { contains: search } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          createdAt: true,
          _count: {
            select: { orders: true },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    const items: UserListItem[] = users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      role: user.role,
      createdAt: user.createdAt,
      orderCount: user._count.orders,
    }));

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<UserDetails | null> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { orders: true },
        },
        orders: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            orderNumber: true,
            status: true,
            total: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) return null;

    const successfulStatuses = [
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
    ] as const;

    const [successfulOrderCount, totalSpent] = await Promise.all([
      prisma.order.count({
        where: {
          userId: id,
          status: { in: [...successfulStatuses] },
        },
      }),
      prisma.order.aggregate({
        where: {
          userId: id,
          status: { in: [...successfulStatuses] },
        },
        _sum: { total: true },
      }),
    ]);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      orderCount: user._count.orders,
      successfulOrderCount,
      totalSpent: Number(totalSpent._sum.total ?? 0),
      recentOrders: user.orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        total: Number(order.total),
        createdAt: order.createdAt,
      })),
    };
  }

  async findRoleById(id: string): Promise<UserRole | null> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { role: true },
    });

    return user?.role ?? null;
  }

  async countAdmins() {
    return prisma.user.count({
      where: { role: "ADMIN" },
    });
  }

  async updateRole(id: string, role: UserRole): Promise<UserDetails> {
    await prisma.user.update({
      where: { id },
      data: { role },
    });

    const updatedUser = await this.findById(id);

    if (!updatedUser) {
      throw new Error("User not found after role update");
    }

    return updatedUser;
  }

  async findProfileById(id: string): Promise<UserProfile | null> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        createdAt: true,
      },
    });

    return user;
  }

  async updateProfileName(id: string, name: string): Promise<UserProfile> {
    return prisma.user.update({
      where: { id },
      data: { name },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        createdAt: true,
      },
    });
  }}