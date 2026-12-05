import type { ReviewEntity, ReviewStatus } from "../entities/review.entity";

export interface CreateReviewInput {
  userId: string;
  productId: string;
  orderItemId?: string;
  rating: number;
  title?: string;
  comment: string;
}

export interface ListReviewsInput {
  page: number;
  limit: number;
  status?: ReviewStatus;
  productId?: string;
}

export interface ReviewRepository {
  create(input: CreateReviewInput): Promise<ReviewEntity>;
  findPublicByProduct(productId: string, page: number, limit: number): Promise<unknown>;
  findByUser(userId: string, page: number, limit: number): Promise<unknown>;
  findMany(input: ListReviewsInput): Promise<unknown>;
  updateStatus(id: string, status: ReviewStatus): Promise<ReviewEntity>;
  delete(id: string): Promise<ReviewEntity>;
}