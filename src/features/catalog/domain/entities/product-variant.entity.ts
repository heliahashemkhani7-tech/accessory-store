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

  discountPrice: number | null;
  discountStartsAt: Date | null;
  discountEndsAt: Date | null;
  discountIsActive: boolean;

  isActive: boolean;
  attributes: ProductVariantAttributeEntity[];
  createdAt: Date;
  updatedAt: Date;
};
