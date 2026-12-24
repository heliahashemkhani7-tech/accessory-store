export type ReviewReportStatus = "PENDING" | "REVIEWED" | "DISMISSED";

export interface ReviewReportEntity {
  id: string;
  reviewId: string;
  reporterId: string;
  reason: string;
  status: ReviewReportStatus;
  createdAt: Date;
  updatedAt: Date;
}