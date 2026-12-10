export type BrandEntity = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  mediaId: string | null;
  website: string | null;
  isActive: boolean;
  categoryIds: string[];
  createdAt: Date;
  updatedAt: Date;
};
