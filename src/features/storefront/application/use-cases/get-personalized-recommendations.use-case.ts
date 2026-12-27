import { PrismaPersonalizedRecommendationsRepository } from "../../infrastructure/repositories/prisma-personalized-recommendations.repository";

type Input = {
  userId?: string;
  viewedProductIds: string[];
  limit?: number;
};

export class GetPersonalizedRecommendationsUseCase {
  constructor(
    private readonly repository: PrismaPersonalizedRecommendationsRepository,
  ) {}

  execute(input: Input) {
    return this.repository.findMany({
      ...input,
      viewedProductIds: [...new Set(input.viewedProductIds)].slice(0, 8),
      limit: Math.min(Math.max(input.limit ?? 8, 1), 12),
    });
  }
}
