import { PrismaAddressRepository } from "./infrastructure/repositories/prisma-address.repository";

import { CreateAddressUseCase } from "./application/use-cases/create-address.use-case";
import { ListAddressesUseCase } from "./application/use-cases/list-addresses.use-case";
import { GetAddressByIdUseCase } from "./application/use-cases/get-address-by-id.use-case";
import { UpdateAddressUseCase } from "./application/use-cases/update-address.use-case";
import { DeleteAddressUseCase } from "./application/use-cases/delete-address.use-case";
import { SetDefaultAddressUseCase } from "./application/use-cases/set-default-address.use-case";

const addressRepository = new PrismaAddressRepository();

export const addressModule = {
  create: new CreateAddressUseCase(addressRepository),
  list: new ListAddressesUseCase(addressRepository),
  getById: new GetAddressByIdUseCase(addressRepository),
  update: new UpdateAddressUseCase(addressRepository),
  delete: new DeleteAddressUseCase(addressRepository),
  setDefault: new SetDefaultAddressUseCase(addressRepository),
};