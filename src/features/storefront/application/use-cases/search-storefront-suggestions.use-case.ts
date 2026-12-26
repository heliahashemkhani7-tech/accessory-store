import type { PrismaStorefrontSearchRepository } from "../../infrastructure/repositories/prisma-storefront-search.repository";

export class SearchStorefrontSuggestionsUseCase {
  constructor(
    private readonly repository: PrismaStorefrontSearchRepository,
  ) {}

  async execute(query: string) {
    return this.repository.findSuggestions(query);
  }
}
