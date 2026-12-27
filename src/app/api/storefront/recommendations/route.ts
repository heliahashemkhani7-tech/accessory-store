import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { GetPersonalizedRecommendationsUseCase } from "@/features/storefront/application/use-cases/get-personalized-recommendations.use-case";
import { PrismaPersonalizedRecommendationsRepository } from "@/features/storefront/infrastructure/repositories/prisma-personalized-recommendations.repository";
import { withApiHandler } from "@/shared/http/api-handler";
import { successResponse } from "@/shared/http/api-response";

const recommendations = new GetPersonalizedRecommendationsUseCase(
  new PrismaPersonalizedRecommendationsRepository(),
);

export const GET = withApiHandler(async (request: NextRequest) => {
  const session = await auth();
  const viewedProductIds = (
    request.nextUrl.searchParams.get("viewed") ?? ""
  )
    .split(",")
    .map((id) => id.trim())
    .filter((id) => /^[a-zA-Z0-9_-]{1,100}$/.test(id))
    .slice(0, 8);

  const items = await recommendations.execute({
    userId: session?.user?.id,
    viewedProductIds,
    limit: 8,
  });

  return successResponse(items);
});
