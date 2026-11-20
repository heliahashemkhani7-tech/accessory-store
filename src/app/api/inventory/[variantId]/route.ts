import { requireAdmin } from "@/shared/auth/authorization";
import { inventoryModule } from "@/features/inventory/inventory.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ variantId: string }>;
};

export const GET = withApiHandler(async (_request: Request, context: RouteContext) => {
  await requireAdmin();
  const { variantId } = await context.params;

  const inventory = await inventoryModule.getInventoryByVariant.execute(variantId);

  return successResponse(inventory);
});