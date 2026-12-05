import { ReviewUseCases } from "./application/use-cases/review.use-cases";
import { PrismaReviewRepository } from "./infrastructure/repositories/prisma-review.repository";

const reviewRepository = new PrismaReviewRepository();

export const reviewsModule = new ReviewUseCases(reviewRepository);