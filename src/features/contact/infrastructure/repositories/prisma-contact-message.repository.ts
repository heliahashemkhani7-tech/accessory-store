import { prisma } from "@/shared/database/prisma";
import type {
  ContactMessageRepository,
  CreateContactMessageInput,
  UpdateContactMessageInput,
} from "../../domain/repositories/contact-message.repository";
import type {
  ContactMessageEntity,
  ContactMessageStatus,
} from "../../domain/entities/contact-message.entity";

export class PrismaContactMessageRepository
  implements ContactMessageRepository
{
  async create(
    input: CreateContactMessageInput,
  ): Promise<ContactMessageEntity> {
    return prisma.contactMessage.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        subject: input.subject,
        message: input.message,
      },
    });
  }

  async findMany(
    status?: ContactMessageStatus,
  ): Promise<ContactMessageEntity[]> {
    return prisma.contactMessage.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string): Promise<ContactMessageEntity | null> {
    return prisma.contactMessage.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    input: UpdateContactMessageInput,
  ): Promise<ContactMessageEntity> {
    return prisma.contactMessage.update({
      where: { id },
      data: input,
    });
  }

  async delete(id: string): Promise<ContactMessageEntity> {
    return prisma.contactMessage.delete({
      where: { id },
    });
  }
}