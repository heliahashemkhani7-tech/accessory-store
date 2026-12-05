export type WishlistVariantEntity = {
  id: string;
  name: string | null;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  discountPrice: number | null;
  discountIsActive: boolean;
  discountStartsAt: Date | null;
  discountEndsAt: Date | null;
  availableQuantity: number;
  isAvailable: boolean;
};

export type WishlistProductEntity = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  images: {
    url: string;
    alt: string | null;
    isPrimary: boolean;
    sortOrder: number;
  }[];
  variants: WishlistVariantEntity[];
  createdAt: Date;
};

export type WishlistItemEntity = {
  id: string;
  product: WishlistProductEntity;
  createdAt: Date;
};

export type WishlistEntity = {
  id: string;
  userId: string;
  items: WishlistItemEntity[];
  totalItems: number;
  createdAt: Date;
  updatedAt: Date;
};