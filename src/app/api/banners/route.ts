import { bannerModule } from "@/features/content/banner.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const banners = await bannerModule.list(false);
  return successResponse(banners);
});
