import { ManageContactMessagesUseCase } from "./application/use-cases/manage-contact-messages.use-case";
import { PrismaContactMessageRepository } from "./infrastructure/repositories/prisma-contact-message.repository";

const contactMessageRepository = new PrismaContactMessageRepository();

export const contactModule = new ManageContactMessagesUseCase(
  contactMessageRepository,
);