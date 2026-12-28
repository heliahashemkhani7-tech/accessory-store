export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

export type ProductEntity = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  preparationMinDays: number;
  preparationMaxDays: number;
  status: ProductStatus;
  categoryId: string;
  brandId: string | null;
  badges: string[];
  createdAt: Date;
  updatedAt: Date;
};
