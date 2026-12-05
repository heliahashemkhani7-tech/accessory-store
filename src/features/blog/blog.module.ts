import { BlogUseCases } from "./application/use-cases/blog.use-cases";
import { PrismaBlogRepository } from "./infrastructure/repositories/prisma-blog.repository";

const blogRepository = new PrismaBlogRepository();

export const blogModule = new BlogUseCases(blogRepository);