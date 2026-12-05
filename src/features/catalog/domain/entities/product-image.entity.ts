export type ProductImageEntity = {
  id: string;
  productId: string;
  fileId: string | null;
  url: string;
  thumbnailUrl: string | null;
  alt: string | null;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: Date;
};