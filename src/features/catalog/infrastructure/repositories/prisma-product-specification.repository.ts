import { prisma } from "@/shared/database/prisma";

import type {
  ProductSpecificationEntity,
  ProductSpecificationInput,
} from "../../domain/entities/product-specification.entity";

import type { ProductSpecificationRepository } from "../../domain/repositories/product-specification.repository";

function toEntity(
  specification: {
    id: string;
    productId: string;
    name: string;
    value: string;
    sortOrder: number;
  },
): ProductSpecificationEntity {
  return {
    id: specification.id,
    productId: specification.productId,
    name: specification.name,
    value: specification.value,
    sortOrder: specification.sortOrder,
  };
}

export class PrismaProductSpecificationRepository
  implements ProductSpecificationRepository
{
  async findByProductId(productId: string) {
    const specifications = await prisma.productSpecification.findMany({
      where: { productId },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });

    return specifications.map(toEntity);
  }

  async replaceForProduct(
    productId: string,
    specifications: ProductSpecificationInput[],
  ) {
    return prisma.$transaction(async (transaction) => {
      await transaction.productSpecification.deleteMany({
        where: { productId },
      });

      if (specifications.length > 0) {
        await transaction.productSpecification.createMany({
          data: specifications.map((specification, index) => ({
            productId,
            name: specification.name,
            value: specification.value,
            sortOrder: index,
          })),
        });
      }

      const saved = await transaction.productSpecification.findMany({
        where: { productId },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      });

      return saved.map(toEntity);
    });
  }
}