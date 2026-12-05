import type {
  AddressOwnershipInput,
  AddressRepository,
} from "../../domain/repositories/address.repository";

export class GetAddressByIdUseCase {
  constructor(private readonly addressRepository: AddressRepository) {}

  execute(input: AddressOwnershipInput) {
    return this.addressRepository.findById(input);
  }
}