import { PrismaProductRepository } from "./infrastructure/repositories/prisma-product.repository";

import { CreateProductUseCase } from "./application/use-cases/create-product.use-case";
import { GetProductByIdUseCase } from "./application/use-cases/get-product-by-id.use-case";
import { GetProductBySlugUseCase } from "./application/use-cases/get-product-by-slug.use-case";
import { ListProductsUseCase } from "./application/use-cases/list-products.use-case";
import { UpdateProductUseCase } from "./application/use-cases/update-product.use-case";
import { DeleteProductUseCase } from "./application/use-cases/delete-product.use-case";

const productRepository = new PrismaProductRepository();

export const productModule = {
  createProduct: new CreateProductUseCase(productRepository),
  getProductById: new GetProductByIdUseCase(productRepository),
  getProductBySlug: new GetProductBySlugUseCase(productRepository),
  listProducts: new ListProductsUseCase(productRepository),
  updateProduct: new UpdateProductUseCase(productRepository),
  deleteProduct: new DeleteProductUseCase(productRepository),
};
