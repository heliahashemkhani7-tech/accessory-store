import type {
  AddressRepository,
  UpdateAddressInput,
} from "../../domain/repositories/address.repository";

export class UpdateAddressUseCase {
  constructor(private readonly addressRepository: AddressRepository) {}

  execute(input: UpdateAddressInput) {
    return this.addressRepository.update(input);
  }
}