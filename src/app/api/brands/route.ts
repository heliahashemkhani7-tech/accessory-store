import { brandModule } from "@/features/brands/brand.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const brands = await brandModule.list(false);
  return successResponse(brands);
});
