export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT";

export type DiscountEntity = {
  id: string;
  name: string;
  description: string | null;
  type: DiscountType;
  value: number;
  minOrderAmount: number | null;
  maxDiscountAmount: number | null;
  usageLimit: number | null;
  perUserLimit: number | null;
  startsAt: Date;
  endsAt: Date;
  isActive: boolean;
  couponCount: number;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
};