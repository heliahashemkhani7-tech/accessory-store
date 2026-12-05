import type { AddressRepository } from "../../domain/repositories/address.repository";

export class ListAddressesUseCase {
  constructor(private readonly addressRepository: AddressRepository) {}

  execute(userId: string) {
    return this.addressRepository.findAllByUserId(userId);
  }
}