import { NextRequest } from "next/server";
import { prisma } from "@/shared/database/prisma";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const body = (await request.json()) as {
    items?: Array<{
      variantId?: string;
      quantity?: number;
    }>;
  };

  if (
    !Array.isArray(body.items) ||
    body.items.length === 0 ||
    body.items.length > 100
  ) {
    throw new Error("اطلاعات اقلام سبد معتبر نیست.");
  }

  const requestedItems = body.items.map((item) => {
    if (
      typeof item.variantId !== "string" ||
      !item.variantId.trim() ||
      !Number.isInteger(item.quantity) ||
      !item.quantity ||
      item.quantity < 1 ||
      item.quantity > 100
    ) {
      throw new Error("اطلاعات یکی از اقلام سبد معتبر نیست.");
    }

    return {
      variantId: item.variantId,
      quantity: item.quantity,
    };
  });

  const variantIds = [...new Set(requestedItems.map((item) => item.variantId))];

  const variants = await prisma.productVariant.findMany({
    where: {
      id: { in: variantIds },
    },
    include: {
      product: {
        select: {
          name: true,
          slug: true,
          status: true,
          images: {
            take: 1,
            orderBy: [
              { isPrimary: "desc" },
              { sortOrder: "asc" },
              { createdAt: "asc" },
            ],
            select: {
              url: true,
              thumbnailUrl: true,
              alt: true,
            },
          },
        },
      },
      inventory: {
        select: {
          quantity: true,
          reservedQuantity: true,
        },
      },
    },
  });

  const variantMap = new Map(variants.map((variant) => [variant.id, variant]));
  const now = new Date();

  const items = requestedItems.map((requested) => {
    const variant = variantMap.get(requested.variantId);

    if (!variant) {
      return {
        variantId: requested.variantId,
        quantity: requested.quantity,
        productName: "محصول در دسترس نیست",
        productSlug: null,
        productImage: null,
        variantName: null,
        sku: null,
        price: null,
        compareAtPrice: null,
        subtotal: null,
        availableQuantity: 0,
        isAvailable: false,
        unavailableReason: "این تنوع محصول دیگر وجود ندارد.",
      };
    }

    const availableQuantity = variant.inventory
      ? Math.max(
          0,
          variant.inventory.quantity - variant.inventory.reservedQuantity,
        )
      : 0;

    const originalPrice = Number(variant.price);

    const hasActiveDiscount =
      variant.discountIsActive &&
      variant.discountPrice !== null &&
      variant.discountStartsAt !== null &&
      variant.discountEndsAt !== null &&
      variant.discountStartsAt <= now &&
      variant.discountEndsAt >= now &&
      Number(variant.discountPrice) < originalPrice;

    const price = hasActiveDiscount
      ? Number(variant.discountPrice)
      : originalPrice;

    const compareAtPrice = hasActiveDiscount
      ? originalPrice
      : variant.compareAtPrice !== null
        ? Number(variant.compareAtPrice)
        : null;

    const isActive =
      variant.isActive && variant.product.status === "ACTIVE";

    const isAvailable =
      isActive && availableQuantity >= requested.quantity;

    const productImage = variant.product.images[0] ?? null;

    return {
      variantId: variant.id,
      quantity: requested.quantity,
      productName: variant.product.name,
      productSlug: variant.product.slug,
      productImage: productImage
        ? {
            url: productImage.url,
            thumbnailUrl: productImage.thumbnailUrl,
            alt: productImage.alt ?? variant.product.name,
          }
        : null,
      variantName: variant.name,
      sku: variant.sku,
      price,
      compareAtPrice,
      hasActiveDirectDiscount: hasActiveDiscount,
      subtotal: price * requested.quantity,
      availableQuantity,
      isAvailable,
      unavailableReason: !isActive
        ? "این محصول در حال حاضر فعال نیست."
        : availableQuantity === 0
          ? "این تنوع محصول ناموجود است."
          : availableQuantity < requested.quantity
            ? `فقط ${availableQuantity} عدد موجود است.`
            : null,
    };
  });

  return successResponse(items);
});