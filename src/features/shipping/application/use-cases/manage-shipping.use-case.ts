import type {
  CreateShipmentInput,
  CreateShippingMethodInput,
  ShippingRepository,
  UpdateShipmentInput,
  UpdateShippingMethodInput,
} from "../../domain/repositories/shipping.repository";

export class ManageShippingUseCase {
  constructor(private readonly repository: ShippingRepository) {}

  listMethods() {
    return this.repository.findMethods();
  }

  createMethod(input: CreateShippingMethodInput) {
    return this.repository.createMethod(input);
  }

  updateMethod(input: UpdateShippingMethodInput) {
    return this.repository.updateMethod(input);
  }

  createShipment(input: CreateShipmentInput) {
    return this.repository.createShipment(input);
  }

  updateShipment(input: UpdateShipmentInput) {
    return this.repository.updateShipment(input);
  }

  findShipment(orderId: string) {
    return this.repository.findShipment(orderId);
  }
}