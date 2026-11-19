export type ProductVariantAttributeEntity = {
  attributeValueId: string;
  value: string;
  attributeId: string;
  attributeName: string;
};

export type ProductVariantEntity = {
  id: string;
  productId: string;
  sku: string;
  name: string | null;
  price: number;
  compareAtPrice: number | null;
  isActive: boolean;
  attributes: ProductVariantAttributeEntity[];
  createdAt: Date;
  updatedAt: Date;
};