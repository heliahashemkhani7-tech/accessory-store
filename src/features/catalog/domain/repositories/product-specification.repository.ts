import type {
  ProductSpecificationEntity,
  ProductSpecificationInput,
} from "../entities/product-specification.entity";

export interface ProductSpecificationRepository {
  findByProductId(
    productId: string,
  ): Promise<ProductSpecificationEntity[]>;

  replaceForProduct(
    productId: string,
    specifications: ProductSpecificationInput[],
  ): Promise<ProductSpecificationEntity[]>;
}