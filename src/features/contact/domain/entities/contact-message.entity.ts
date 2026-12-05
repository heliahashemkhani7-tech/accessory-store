export type ContactMessageStatus =
  | "NEW"
  | "IN_PROGRESS"
  | "ANSWERED"
  | "CLOSED";

export type ContactMessageEntity = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  adminNote: string | null;
  createdAt: Date;
  updatedAt: Date;
};