import { NextRequest } from "next/server";

import { wishlistModule } from "@/features/wishlist/wishlist.module";
import { addWishlistProductSchema } from "@/features/wishlist/presentation/schemas/wishlist.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();

  const validation = addWishlistProductSchema.safeParse(
    await request.json(),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Invalid wishlist product data.",
      statusCode: 400,
    });
  }

  const wishlist = await wishlistModule.addProduct.execute({
    userId: session.user.id,
    ...validation.data,
  });

  return successResponse(
    wishlist,
    "Product added to wishlist successfully.",
    201,
  );
});