import type {
  AddressOwnershipInput,
  AddressRepository,
} from "../../domain/repositories/address.repository";

export class DeleteAddressUseCase {
  constructor(private readonly addressRepository: AddressRepository) {}

  execute(input: AddressOwnershipInput) {
    return this.addressRepository.delete(input);
  }
}