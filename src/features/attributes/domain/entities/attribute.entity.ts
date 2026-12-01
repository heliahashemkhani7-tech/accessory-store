export type AttributeValueEntity = {
  id: string;
  attributeId: string;
  value: string;
  slug: string;
};

export type AttributeEntity = {
  id: string;
  name: string;
  slug: string;
  categoryIds: string[];
  values: AttributeValueEntity[];
  createdAt: Date;
  updatedAt: Date;
};
