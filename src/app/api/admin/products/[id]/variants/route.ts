import { requireAdmin } from "@/shared/auth/authorization";
import { productVariantModule } from "@/features/catalog/product-variant.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withApiHandler(async (_request: Request, context: RouteContext) => {
  await requireAdmin();

  const { id } = await context.params;
  const variants = await productVariantModule.listByProduct.execute(id);

  return successResponse(variants);
});