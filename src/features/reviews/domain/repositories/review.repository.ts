import type { ReviewEntity, ReviewStatus } from "../entities/review.entity";
import type {
  ReviewReportEntity,
  ReviewReportStatus,
} from "../entities/review-report.entity";

export interface CreateReviewInput {
  userId: string;
  productId: string;
  orderItemId?: string;
  rating: number;
  title?: string;
  comment: string;
}

export interface UpdateAdminReviewInput {
  id: string;
  rating: number;
  title?: string;
  comment: string;
}

export type PublicReviewSort = "newest" | "oldest" | "highest" | "lowest";

export interface ListPublicReviewsInput {
  productId: string;
  page: number;
  limit: number;
  sort: PublicReviewSort;
  verifiedOnly: boolean;
}
export interface ListReviewsInput {
  page: number;
  limit: number;
  status?: ReviewStatus;
  productId?: string;
}


export interface CreateReviewReportInput {
  reviewId: string;
  reporterId: string;
  reason: string;
}

export interface ListReviewReportsInput {
  page: number;
  limit: number;
  status?: ReviewReportStatus;
}
export interface ReviewRepository {
  create(input: CreateReviewInput): Promise<ReviewEntity>;
  findPublicByProduct(input: ListPublicReviewsInput): Promise<unknown>;
  findByUser(userId: string, page: number, limit: number): Promise<unknown>;
  findMany(input: ListReviewsInput): Promise<unknown>;
  updateContentByAdmin(input: UpdateAdminReviewInput): Promise<ReviewEntity>;
  updateStatus(id: string, status: ReviewStatus): Promise<ReviewEntity>;
  delete(id: string): Promise<ReviewEntity>;
  createReport(input: CreateReviewReportInput): Promise<ReviewReportEntity>;
  findReports(input: ListReviewReportsInput): Promise<unknown>;
  updateReportStatus(id: string, status: ReviewReportStatus): Promise<ReviewReportEntity>;
}