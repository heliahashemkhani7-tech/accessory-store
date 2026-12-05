import type {
  AttributeEntity,
  AttributeValueEntity,
} from "../entities/attribute.entity";

export type CreateAttributeInput = {
  name: string;
  slug: string;
  categoryIds?: string[];
};

export type UpdateAttributeInput = {
  name?: string;
  slug?: string;
  categoryIds?: string[];
};

export type CreateAttributeValueInput = {
  value: string;
  slug: string;
};

export type UpdateAttributeValueInput = {
  value?: string;
  slug?: string;
};

export interface AttributeRepository {
  findMany(publicOnly?: boolean): Promise<AttributeEntity[]>;
  findById(id: string): Promise<AttributeEntity | null>;
  create(input: CreateAttributeInput): Promise<AttributeEntity>;
  update(id: string, input: UpdateAttributeInput): Promise<AttributeEntity>;
  delete(id: string): Promise<void>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
  categoriesExist(ids: string[]): Promise<boolean>;
  hasUsedValues(attributeId: string): Promise<boolean>;

  findValues(attributeId: string): Promise<AttributeValueEntity[]>;
  findValue(attributeId: string, valueId: string): Promise<AttributeValueEntity | null>;
  createValue(attributeId: string, input: CreateAttributeValueInput): Promise<AttributeValueEntity>;
  updateValue(attributeId: string, valueId: string, input: UpdateAttributeValueInput): Promise<AttributeValueEntity>;
  deleteValue(attributeId: string, valueId: string): Promise<void>;
  valueSlugExists(attributeId: string, slug: string, excludeId?: string): Promise<boolean>;
  valueIsUsed(valueId: string): Promise<boolean>;
}
