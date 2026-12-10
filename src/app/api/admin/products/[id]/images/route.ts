import { NextRequest } from "next/server";
import { requireAdmin } from "@/shared/auth/authorization";
import { productImageModule } from "@/features/catalog/product-image.module";
import { withApiHandler } from "@/shared/http/api-handler";
import { successResponse } from "@/shared/http/api-response";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;
    const images = await productImageModule.list.execute(id);
    return successResponse(images);
  },
);