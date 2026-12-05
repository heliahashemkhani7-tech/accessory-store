import type {
  AddressRepository,
  CreateAddressInput,
} from "../../domain/repositories/address.repository";

export class CreateAddressUseCase {
  constructor(private readonly addressRepository: AddressRepository) {}

  execute(input: CreateAddressInput) {
    return this.addressRepository.create(input);
  }
}