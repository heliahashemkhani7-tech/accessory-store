import type {
  DiscountEntity,
  DiscountType,
} from "../entities/discount.entity";

import type { CouponEntity } from "../entities/coupon.entity";

// Discount inputs

export type CreateDiscountInput = {
  name: string;
  description?: string | null;
  type: DiscountType;
  value: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  startsAt: Date;
  endsAt: Date;
  isActive?: boolean;
};

export type UpdateDiscountInput = Partial<CreateDiscountInput>;

export type DiscountFilters = {
  search?: string;
  type?: DiscountType;
  isActive?: boolean;
  page?: number;
  limit?: number;
};

export type PaginatedDiscounts = {
  items: DiscountEntity[];
  total: number;
};

// Coupon inputs

export type CreateCouponInput = {
  discountId: string;
  code: string;
  isActive?: boolean;
};

export type UpdateCouponInput = {
  code?: string;
  isActive?: boolean;
};

// Coupon validation

export type ValidateCouponInput = {
  userId: string;
  code: string;
};

export type ValidateCouponResult = {
  couponId: string;
  code: string;
  discountId: string;
  discountName: string;
  discountType: string;
  discountValue: number;
  subtotal: number;
  couponDiscountAmount: number;
  totalAfterCoupon: number;
};

export interface DiscountRepository {
  // Discount management

  createDiscount(data: CreateDiscountInput): Promise<DiscountEntity>;

  findDiscountById(id: string): Promise<DiscountEntity | null>;

  findDiscounts(
    filters: DiscountFilters,
  ): Promise<PaginatedDiscounts>;

  updateDiscount(
    id: string,
    data: UpdateDiscountInput,
  ): Promise<DiscountEntity>;

  deactivateDiscount(id: string): Promise<void>;

  // Coupon management

  createCoupon(data: CreateCouponInput): Promise<CouponEntity>;

  findCouponsByDiscountId(
    discountId: string,
  ): Promise<CouponEntity[]>;

  updateCoupon(
    id: string,
    data: UpdateCouponInput,
  ): Promise<CouponEntity>;

  deactivateCoupon(id: string): Promise<void>;

  // Coupon validation

  validateCoupon(
    input: ValidateCouponInput,
  ): Promise<ValidateCouponResult>;
}