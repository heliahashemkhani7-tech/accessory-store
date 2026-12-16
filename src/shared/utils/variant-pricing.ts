type VariantPricingInput = {
  price: number;
  compareAtPrice: number | null;
  discountPrice: number | null;
  discountIsActive: boolean;
  discountStartsAt: Date | null;
  discountEndsAt: Date | null;
};

export function resolveVariantPricing(
  variant: VariantPricingInput,
  now = new Date(),
) {
  const hasValidDiscount =
    variant.discountIsActive &&
    variant.discountPrice !== null &&
    variant.discountStartsAt !== null &&
    variant.discountEndsAt !== null &&
    variant.discountStartsAt <= now &&
    variant.discountEndsAt >= now &&
    variant.discountPrice < variant.price;

  return {
    price: hasValidDiscount
      ? variant.discountPrice!
      : variant.price,
    regularPrice: variant.price,
    compareAtPrice: hasValidDiscount
      ? variant.price
      : variant.compareAtPrice,
    hasDiscount: hasValidDiscount,
  };
}
