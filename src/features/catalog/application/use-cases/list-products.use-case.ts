import type {
  ProductFilters,
  ProductRepository,
} from "../../domain/repositories/product.repository";

export class ListProductsUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(filters: ProductFilters = {}) {
    return this.productRepository.findMany(filters);
  }
}
