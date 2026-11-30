import { categoryModule } from "@/features/categories/category.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const categories = await categoryModule.list(false);
  return successResponse(categories);
});
