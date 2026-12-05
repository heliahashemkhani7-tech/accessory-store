import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type {
  ContactMessageRepository,
  CreateContactMessageInput,
  UpdateContactMessageInput,
} from "../../domain/repositories/contact-message.repository";
import type { ContactMessageStatus } from "../../domain/entities/contact-message.entity";

function contactMessageNotFound() {
  return new AppError({
    code: ERROR_CODES.NOT_FOUND,
    message: "Contact message was not found.",
    statusCode: 404,
  });
}

export class ManageContactMessagesUseCase {
  constructor(private readonly repository: ContactMessageRepository) {}

  create(input: CreateContactMessageInput) {
    return this.repository.create(input);
  }

  list(status?: ContactMessageStatus) {
    return this.repository.findMany(status);
  }

  async getById(id: string) {
    const contactMessage = await this.repository.findById(id);

    if (!contactMessage) {
      throw contactMessageNotFound();
    }

    return contactMessage;
  }

  async update(id: string, input: UpdateContactMessageInput) {
    await this.getById(id);
    return this.repository.update(id, input);
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repository.delete(id);
  }
}