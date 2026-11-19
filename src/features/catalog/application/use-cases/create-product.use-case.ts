
import type {
  CreateProductInput,
  ProductRepository,
} from "../../domain/repositories/product.repository";

export class CreateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository
  ) {}

  async execute(input: CreateProductInput) {
    return this.productRepository.create(input);
  }
}
