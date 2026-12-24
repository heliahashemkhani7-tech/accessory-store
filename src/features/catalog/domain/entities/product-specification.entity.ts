export type ProductSpecificationEntity = {
  id: string;
  productId: string;
  name: string;
  value: string;
  sortOrder: number;
};

export type ProductSpecificationInput = {
  name: string;
  value: string;
  sortOrder: number;
};