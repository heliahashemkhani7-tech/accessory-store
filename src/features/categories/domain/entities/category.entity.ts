export type CategoryEntity = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  mediaId: string | null;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};
