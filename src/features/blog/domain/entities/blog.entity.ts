export type PostStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type CommentStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface PostEntity {
  id: string;
  authorId: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  mediaId: string | null;
  status: PostStatus;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TagEntity {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
}

export interface PostCommentEntity {
  id: string;
  postId: string;
  userId: string | null;
  name: string | null;
  email: string | null;
  content: string;
  status: CommentStatus;
  createdAt: Date;
  updatedAt: Date;
}
export interface PostWithRelations extends PostEntity {
  author: {
    id: string;
    name: string | null;
  };
  tags: {
    tag: TagEntity;
  }[];
}