import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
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
import type { CommentStatus } from "../../domain/entities/blog.entity";

type MediaVerifier = {
  executeByUrl(mediaId: string, url: string): Promise<boolean>;
};

function blogError(message: string, statusCode: number) {
  return new AppError({
    code: statusCode === 404 ? ERROR_CODES.NOT_FOUND : ERROR_CODES.CONFLICT,
    message,
    statusCode,
  });
}

export class BlogUseCases {
  constructor(
    private readonly repository: BlogRepository,
    private readonly mediaVerifier: MediaVerifier,
  ) {}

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

  private async validateMedia(mediaId: string, url: string) {
    const isValid = await this.mediaVerifier.executeByUrl(mediaId, url);

    if (!isValid) {
      throw blogError("Post cover image media is invalid.", 400);
    }
  }

  async createPost(input: CreatePostInput) {
    if (input.coverImage && !input.mediaId) {
      throw blogError("A valid media ID is required for a post cover image.", 400);
    }

    if (input.coverImage && input.mediaId) {
      await this.validateMedia(input.mediaId, input.coverImage);
    }

    if (input.mediaId && !input.coverImage) {
      throw blogError("A post media ID requires a cover image URL.", 400);
    }

    return this.repository.createPost(input);
  }

  async updatePost(id: string, input: UpdatePostInput) {
    const existing = await this.repository.findPostById(id);

    const coverImage =
      input.coverImage !== undefined
        ? input.coverImage
        : existing.coverImage;

    let mediaId = input.mediaId;

    if (input.coverImage === null) {
      mediaId = null;
    } else if (
      input.mediaId === undefined &&
      input.coverImage !== undefined
    ) {
      mediaId = existing.mediaId;
    }

    if (
      coverImage !== existing.coverImage &&
      coverImage !== null &&
      !mediaId
    ) {
      throw blogError(
        "A valid media ID is required for a new post cover image.",
        400,
      );
    }

    if (mediaId === null && coverImage !== null) {
      throw blogError(
        "تا زمانی که تصویر جلد نوشته وجود دارد، شناسه رسانه آن را نمی‌توان حذف کرد.",
        400,
      );
    }

    if (mediaId) {
      if (!coverImage) {
        throw blogError("A post media ID requires a cover image URL.", 400);
      }

      await this.validateMedia(mediaId, coverImage);
    }

    return this.repository.updatePost(id, {
      ...input,
      ...(input.coverImage === null
        ? { mediaId: null }
        : mediaId !== undefined
          ? { mediaId }
          : {}),
    });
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