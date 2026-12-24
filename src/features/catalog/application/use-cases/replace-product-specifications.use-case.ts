import type { ProductRepository } from "../../domain/repositories/product.repository";
import type { ProductSpecificationRepository } from "../../domain/repositories/product-specification.repository";
import type { ProductSpecificationInput } from "../../domain/entities/product-specification.entity";
import { ProductNotFoundError } from "../../domain/errors/product.errors";

export class ReplaceProductSpecificationsUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly specificationRepository: ProductSpecificationRepository,
  ) {}

  async execute(
    productId: string,
    specifications: ProductSpecificationInput[],
  ) {
    const product = await this.productRepository.findById(productId);

    if (!product) {
      throw new ProductNotFoundError(productId);
    }

    return this.specificationRepository.replaceForProduct(
      productId,
      specifications,
    );
  }
}