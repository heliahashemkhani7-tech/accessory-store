import { NextRequest } from "next/server";

import { blogModule } from "@/features/blog/blog.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (_request: NextRequest) => {
  const tags = await blogModule.listTags();
  return successResponse(tags);
});