import { BlogUseCases } from "./application/use-cases/blog.use-cases";
import { PrismaBlogRepository } from "./infrastructure/repositories/prisma-blog.repository";
import { mediaModule } from "../media/media.module";

const blogRepository = new PrismaBlogRepository();

export const blogModule = new BlogUseCases(blogRepository, mediaModule.verify);