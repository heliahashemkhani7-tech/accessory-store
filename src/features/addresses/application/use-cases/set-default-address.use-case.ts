import type {
  AddressOwnershipInput,
  AddressRepository,
} from "../../domain/repositories/address.repository";

export class SetDefaultAddressUseCase {
  constructor(private readonly addressRepository: AddressRepository) {}

  execute(input: AddressOwnershipInput) {
    return this.addressRepository.setDefault(input);
  }
}