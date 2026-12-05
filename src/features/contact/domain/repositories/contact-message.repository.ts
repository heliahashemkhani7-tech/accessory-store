import type {
  ContactMessageEntity,
  ContactMessageStatus,
} from "../entities/contact-message.entity";

export type CreateContactMessageInput = {
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
};

export type UpdateContactMessageInput = {
  status?: ContactMessageStatus;
  adminNote?: string | null;
};

export interface ContactMessageRepository {
  create(input: CreateContactMessageInput): Promise<ContactMessageEntity>;
  findMany(status?: ContactMessageStatus): Promise<ContactMessageEntity[]>;
  findById(id: string): Promise<ContactMessageEntity | null>;
  update(
    id: string,
    input: UpdateContactMessageInput,
  ): Promise<ContactMessageEntity>;
  delete(id: string): Promise<ContactMessageEntity>;
}