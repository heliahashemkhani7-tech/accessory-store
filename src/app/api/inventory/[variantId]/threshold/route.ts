import { parseJsonBody } from "@/shared/http/parse-json-body";
import { requireAdmin } from "@/shared/auth/authorization";
import { NextRequest } from "next/server";
import { inventoryModule } from "@/features/inventory/inventory.module";
import { updateLowStockThresholdSchema } from "@/features/inventory/presentation/schemas/inventory.schema";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ variantId: string }>;
};

export const PATCH = withApiHandler(async (request: NextRequest, context: RouteContext) => {
  await requireAdmin();
  const { variantId } = await context.params;
  const body = updateLowStockThresholdSchema.parse(await parseJsonBody(request));

  const inventory = await inventoryModule.updateLowStockThreshold.execute({
    variantId,
    threshold: body.threshold,
  });

  return successResponse(inventory, "حد هشدار موجودی با موفقیت به‌روزرسانی شد.");
});