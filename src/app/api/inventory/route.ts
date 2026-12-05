import { requireAdmin } from "@/shared/auth/authorization";
import { NextRequest } from "next/server";
import { inventoryModule } from "@/features/inventory/inventory.module";
import { inventoryFiltersSchema } from "@/features/inventory/presentation/schemas/inventory.schema";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();
  const query = Object.fromEntries(request.nextUrl.searchParams.entries());
  const filters = inventoryFiltersSchema.parse(query);

  const result = await inventoryModule.listInventories.execute(filters);

  return successResponse(result);
});