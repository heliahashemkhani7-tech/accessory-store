export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

export type ProductEntity = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: ProductStatus;
  categoryId: string;
  brandId: string | null;
  createdAt: Date;
  updatedAt: Date;
};
