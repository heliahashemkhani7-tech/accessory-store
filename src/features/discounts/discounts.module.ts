import { PrismaDiscountRepository } from "./infrastructure/repositories/prisma-discount.repository";

import { ValidateCouponUseCase } from "./application/use-cases/validate-coupon.use-case";

import { CreateDiscountUseCase } from "./application/use-cases/create-discount.use-case";
import { GetDiscountByIdUseCase } from "./application/use-cases/get-discount-by-id.use-case";
import { ListDiscountsUseCase } from "./application/use-cases/list-discounts.use-case";
import { UpdateDiscountUseCase } from "./application/use-cases/update-discount.use-case";
import { DeactivateDiscountUseCase } from "./application/use-cases/deactivate-discount.use-case";

import { CreateCouponUseCase } from "./application/use-cases/create-coupon.use-case";
import { ListCouponsUseCase } from "./application/use-cases/list-coupons.use-case";
import { UpdateCouponUseCase } from "./application/use-cases/update-coupon.use-case";
import { DeactivateCouponUseCase } from "./application/use-cases/deactivate-coupon.use-case";

const discountRepository = new PrismaDiscountRepository();

export const discountsModule = {
  validateCoupon: new ValidateCouponUseCase(discountRepository),

  createDiscount: new CreateDiscountUseCase(discountRepository),
  getDiscountById: new GetDiscountByIdUseCase(discountRepository),
  listDiscounts: new ListDiscountsUseCase(discountRepository),
  updateDiscount: new UpdateDiscountUseCase(discountRepository),
  deactivateDiscount: new DeactivateDiscountUseCase(discountRepository),

  createCoupon: new CreateCouponUseCase(discountRepository),
  listCoupons: new ListCouponsUseCase(discountRepository),
  updateCoupon: new UpdateCouponUseCase(discountRepository),
  deactivateCoupon: new DeactivateCouponUseCase(discountRepository),
};