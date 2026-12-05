import { NextRequest } from "next/server";

import { blogModule } from "@/features/blog/blog.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    const { slug } = await context.params;
    const post = await blogModule.findPostBySlug(slug);
    return successResponse(post);
  },
);