import { wishlistModule } from "@/features/wishlist/wishlist.module";
import { wishlistItemIdSchema } from "@/features/wishlist/presentation/schemas/wishlist.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ itemId: string }>;
};

export const DELETE = withApiHandler(
  async (_request: Request, context: RouteContext) => {
    const session = await requireAuth();
    const { itemId } = await context.params;

    const validation = wishlistItemIdSchema.safeParse({ itemId });

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه محصول در علاقه‌مندی‌ها معتبر نیست.",
        statusCode: 400,
      });
    }

    const wishlist = await wishlistModule.removeItem.execute({
      userId: session.user.id,
      itemId: validation.data.itemId,
    });

    return successResponse(
      wishlist,
      "محصول با موفقیت از علاقه‌مندی‌ها حذف شد.",
    );
  },
);