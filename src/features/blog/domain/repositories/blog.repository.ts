import type { PostWithRelations } from "../entities/blog.entity";
import type {
  CommentStatus,
  PostStatus,
} from "../entities/blog.entity";

export interface ListPostsInput {
  page: number;
  limit: number;
  status?: PostStatus;
  tag?: string;
  search?: string;
}

export interface CreatePostInput {
  authorId: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  coverImage?: string;
  mediaId?: string;
  status: PostStatus;
  tagIds: string[];
}

export interface UpdatePostInput {
  title?: string;
  slug?: string;
  excerpt?: string | null;
  content?: string;
  coverImage?: string | null;
  mediaId?: string | null;
  status?: PostStatus;
  tagIds?: string[];
}

export interface CreateTagInput {
  name: string;
  slug: string;
}

export interface UpdateTagInput {
  name?: string;
  slug?: string;
}

export interface CreateCommentInput {
  postId: string;
  userId: string | null;
  name?: string;
  email?: string;
  content: string;
}

export interface ListCommentsInput {
  page: number;
  limit: number;
  status?: CommentStatus;
  postId?: string;
}

export interface BlogRepository {
  listPosts(input: ListPostsInput, isAdmin: boolean): Promise<unknown>;
  findPostById(id: string): Promise<PostWithRelations>;
  findPostBySlug(slug: string): Promise<PostWithRelations>;
  createPost(input: CreatePostInput): Promise<unknown>;
  updatePost(id: string, input: UpdatePostInput): Promise<unknown>;
  deletePost(id: string): Promise<unknown>;

  listTags(): Promise<unknown>;
  createTag(input: CreateTagInput): Promise<unknown>;
  updateTag(id: string, input: UpdateTagInput): Promise<unknown>;
  deleteTag(id: string): Promise<unknown>;

  listPublicComments(postId: string, page: number, limit: number): Promise<unknown>;
  createComment(input: CreateCommentInput): Promise<{ id: string; status: CommentStatus }>;
  listAdminComments(input: ListCommentsInput): Promise<unknown>;
  updateCommentStatus(id: string, status: CommentStatus): Promise<unknown>;
  deleteComment(id: string): Promise<unknown>;
}