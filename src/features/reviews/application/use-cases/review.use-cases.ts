import type {
  ReviewRepository,
  CreateReviewInput,
  ListReviewsInput,
} from "../../domain/repositories/review.repository";
import type { ReviewStatus } from "../../domain/entities/review.entity";

export class ReviewUseCases {
  constructor(private readonly repository: ReviewRepository) {}

  create(input: CreateReviewInput) {
    return this.repository.create(input);
  }

  listPublic(productId: string, page: number, limit: number) {
    return this.repository.findPublicByProduct(productId, page, limit);
  }

  listMine(userId: string, page: number, limit: number) {
    return this.repository.findByUser(userId, page, limit);
  }

  listAdmin(input: ListReviewsInput) {
    return this.repository.findMany(input);
  }

  updateStatus(id: string, status: ReviewStatus) {
    return this.repository.updateStatus(id, status);
  }

  delete(id: string) {
    return this.repository.delete(id);
  }
}