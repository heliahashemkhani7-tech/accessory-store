import type {
  ReviewRepository,
  CreateReviewInput,
  ListReviewsInput,
  UpdateAdminReviewInput,
  CreateReviewReportInput,
  ListReviewReportsInput,
  ListPublicReviewsInput,
} from "../../domain/repositories/review.repository";
import type { ReviewStatus } from "../../domain/entities/review.entity";
import type { ReviewReportStatus } from "../../domain/entities/review-report.entity";

export class ReviewUseCases {
  constructor(private readonly repository: ReviewRepository) {}

  create(input: CreateReviewInput) {
    return this.repository.create(input);
  }

  listPublic(input: ListPublicReviewsInput) {
    return this.repository.findPublicByProduct(input);
  }

  listMine(userId: string, page: number, limit: number) {
    return this.repository.findByUser(userId, page, limit);
  }

  listAdmin(input: ListReviewsInput) {
    return this.repository.findMany(input);
  }
  updateContentByAdmin(input: UpdateAdminReviewInput) {
    return this.repository.updateContentByAdmin(input);
  }


  createReport(input: CreateReviewReportInput) {
    return this.repository.createReport(input);
  }

  listReports(input: ListReviewReportsInput) {
    return this.repository.findReports(input);
  }

  updateReportStatus(id: string, status: ReviewReportStatus) {
    return this.repository.updateReportStatus(id, status);
  }
  updateStatus(id: string, status: ReviewStatus) {
    return this.repository.updateStatus(id, status);
  }

  delete(id: string) {
    return this.repository.delete(id);
  }
}