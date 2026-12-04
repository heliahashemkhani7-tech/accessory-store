import type {
  BlogRepository,
  ListPostsInput,
  CreatePostInput,
  UpdatePostInput,
  CreateTagInput,
  UpdateTagInput,
  CreateCommentInput,
  ListCommentsInput,
} from "../../domain/repositories/blog.repository";
import type {
  CommentStatus,
  PostStatus,
} from "../../domain/entities/blog.entity";

export class BlogUseCases {
  constructor(private readonly repository: BlogRepository) {}

  listPublicPosts(input: ListPostsInput) {
    return this.repository.listPosts(input, false);
  }

  listAdminPosts(input: ListPostsInput) {
    return this.repository.listPosts(input, true);
  }

  findPostBySlug(slug: string) {
    return this.repository.findPostBySlug(slug);
  }

  findPostById(id: string) {
    return this.repository.findPostById(id);
  }

  createPost(input: CreatePostInput) {
    return this.repository.createPost(input);
  }

  updatePost(id: string, input: UpdatePostInput) {
    return this.repository.updatePost(id, input);
  }

  deletePost(id: string) {
    return this.repository.deletePost(id);
  }

  listTags() {
    return this.repository.listTags();
  }

  createTag(input: CreateTagInput) {
    return this.repository.createTag(input);
  }

  updateTag(id: string, input: UpdateTagInput) {
    return this.repository.updateTag(id, input);
  }

  deleteTag(id: string) {
    return this.repository.deleteTag(id);
  }

  listPublicComments(postId: string, page: number, limit: number) {
    return this.repository.listPublicComments(postId, page, limit);
  }

  createComment(input: CreateCommentInput) {
    return this.repository.createComment(input);
  }

  listAdminComments(input: ListCommentsInput) {
    return this.repository.listAdminComments(input);
  }

  updateCommentStatus(id: string, status: CommentStatus) {
    return this.repository.updateCommentStatus(id, status);
  }

  deleteComment(id: string) {
    return this.repository.deleteComment(id);
  }
}