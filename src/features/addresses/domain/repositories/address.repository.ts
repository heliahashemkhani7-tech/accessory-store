import type { AddressEntity } from "../entities/address.entity";

export type CreateAddressInput = {
  userId: string;
  title?: string | null;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode?: string | null;
  isDefault?: boolean;
};

export type UpdateAddressInput = {
  userId: string;
  addressId: string;
  title?: string | null;
  fullName?: string;
  phone?: string;
  province?: string;
  city?: string;
  address?: string;
  postalCode?: string | null;
  isDefault?: boolean;
};

export type AddressOwnershipInput = {
  userId: string;
  addressId: string;
};

export interface AddressRepository {
  findAllByUserId(userId: string): Promise<AddressEntity[]>;
  findById(input: AddressOwnershipInput): Promise<AddressEntity>;
  create(input: CreateAddressInput): Promise<AddressEntity>;
  update(input: UpdateAddressInput): Promise<AddressEntity>;
  delete(input: AddressOwnershipInput): Promise<void>;
  setDefault(input: AddressOwnershipInput): Promise<AddressEntity>;
}