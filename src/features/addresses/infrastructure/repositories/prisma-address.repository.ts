import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";

import type {
  AddressRepository,
  CreateAddressInput,
  UpdateAddressInput,
  AddressOwnershipInput,
} from "../../domain/repositories/address.repository";

import { AddressNotFoundError } from "../../domain/errors/address.errors";

type TransactionClient = Prisma.TransactionClient;

async function lockUser(
  tx: TransactionClient,
  userId: string,
) {
  await tx.$queryRaw<Array<{ id: string }>>`
    SELECT id
    FROM "User"
    WHERE id = ${userId}
    FOR UPDATE
  `;
}

export class PrismaAddressRepository implements AddressRepository {
  async findAllByUserId(userId: string) {
    return prisma.address.findMany({
      where: { userId },
      orderBy: [
        { isDefault: "desc" },
        { updatedAt: "desc" },
      ],
    });
  }

  async findById(input: AddressOwnershipInput) {
    const address = await prisma.address.findFirst({
      where: {
        id: input.addressId,
        userId: input.userId,
      },
    });

    if (!address) {
      throw new AddressNotFoundError(input.addressId);
    }

    return address;
  }

  async create(input: CreateAddressInput) {
    return prisma.$transaction(async (tx) => {
      await lockUser(tx, input.userId);

      const addressCount = await tx.address.count({
        where: { userId: input.userId },
      });

      const shouldBeDefault =
        addressCount === 0 || input.isDefault === true;

      if (shouldBeDefault) {
        await tx.address.updateMany({
          where: { userId: input.userId },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          userId: input.userId,
          title: input.title,
          fullName: input.fullName,
          phone: input.phone,
          province: input.province,
          city: input.city,
          address: input.address,
          postalCode: input.postalCode,
          isDefault: shouldBeDefault,
        },
      });
    });
  }

  async update(input: UpdateAddressInput) {
    return prisma.$transaction(async (tx) => {
      await lockUser(tx, input.userId);

      const existingAddress = await tx.address.findFirst({
        where: {
          id: input.addressId,
          userId: input.userId,
        },
      });

      if (!existingAddress) {
        throw new AddressNotFoundError(input.addressId);
      }

      if (input.isDefault === true) {
        await tx.address.updateMany({
          where: { userId: input.userId },
          data: { isDefault: false },
        });
      }

      return tx.address.update({
        where: { id: existingAddress.id },
        data: {
          title: input.title,
          fullName: input.fullName,
          phone: input.phone,
          province: input.province,
          city: input.city,
          address: input.address,
          postalCode: input.postalCode,
          ...(input.isDefault !== undefined && {
            isDefault: input.isDefault,
          }),
        },
      });
    });
  }

  async delete(input: AddressOwnershipInput) {
    return prisma.$transaction(async (tx) => {
      await lockUser(tx, input.userId);

      const deleted = await tx.address.deleteMany({
        where: {
          id: input.addressId,
          userId: input.userId,
        },
      });

      if (deleted.count === 0) {
        throw new AddressNotFoundError(input.addressId);
      }
    });
  }

  async setDefault(input: AddressOwnershipInput) {
    return prisma.$transaction(async (tx) => {
      await lockUser(tx, input.userId);

      const address = await tx.address.findFirst({
        where: {
          id: input.addressId,
          userId: input.userId,
        },
      });

      if (!address) {
        throw new AddressNotFoundError(input.addressId);
      }

      await tx.address.updateMany({
        where: { userId: input.userId },
        data: { isDefault: false },
      });

      return tx.address.update({
        where: { id: address.id },
        data: { isDefault: true },
      });
    });
  }
}