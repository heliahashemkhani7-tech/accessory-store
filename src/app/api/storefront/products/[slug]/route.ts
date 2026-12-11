import { storefrontModule } from "@/features/storefront/storefront.module";
import { withApiHandler } from "@/shared/http/api-handler";
import { successResponse } from "@/shared/http/api-response";

export const GET = withApiHandler(
  async (
    _request: Request,
    context: { params: Promise<{ slug: string }> },
  ) => {
    const { slug } = await context.params;

    const product = await storefrontModule.getProductDetails.execute(slug);

    return successResponse(product);
  },
);