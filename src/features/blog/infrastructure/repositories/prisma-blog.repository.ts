import { prisma } from "@/shared/database/prisma";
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

function isPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

function createPagination(page: number, limit: number, totalItems: number) {
  return {
    page,
    limit,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
}

function handleUniqueError(error: unknown): never {
  if (isPrismaErrorCode(error, "P2002")) {
    throw new AppError({
      code: ERROR_CODES.CONFLICT,
      message: "مطلب یا برچسبی با این اسلاگ قبلاً ثبت شده است.",
      statusCode: 409,
    });
  }

  throw error;
}

function notFound(message: string): AppError {
  return new AppError({
    code: ERROR_CODES.NOT_FOUND,
    message,
    statusCode: 404,
  });
}

async function ensureTagsExist(tagIds: string[]): Promise<void> {
  const uniqueTagIds = [...new Set(tagIds)];

  if (uniqueTagIds.length !== tagIds.length) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "شناسه برچسب‌ها نباید تکراری باشند.",
      statusCode: 400,
    });
  }

  if (uniqueTagIds.length === 0) return;

  const count = await prisma.tag.count({
    where: {
      id: { in: uniqueTagIds },
    },
  });

  if (count !== uniqueTagIds.length) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "یک یا چند مورد از برچسب‌های انتخاب‌شده وجود ندارند.",
      statusCode: 400,
    });
  }
}

export class PrismaBlogRepository implements BlogRepository {
  async listPosts(input: ListPostsInput, isAdmin: boolean) {
    const where = {
      ...(isAdmin
        ? input.status
          ? { status: input.status }
          : {}
        : {
            status: "PUBLISHED" as const,
            publishedAt: { not: null },
          }),
      ...(input.tag
        ? { tags: { some: { tag: { slug: input.tag } } } }
        : {}),
      ...(input.search
        ? {
            OR: [
              { title: { contains: input.search } },
              { excerpt: { contains: input.search } },
            ],
          }
        : {}),
    };

    const [items, totalItems] = await prisma.$transaction([
      prisma.post.findMany({
        where,
        include: {
          author: { select: { id: true, name: true } },
          tags: { include: { tag: true } },
        },
        orderBy: isAdmin
          ? { updatedAt: "desc" }
          : { publishedAt: "desc" },
        skip: (input.page - 1) * input.limit,
        take: input.limit,
      }),
      prisma.post.count({ where }),
    ]);

    return {
      items,
      pagination: createPagination(input.page, input.limit, totalItems),
    };
  }

  async findPostById(id: string) {
    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
      },
    });

    if (!post) throw notFound("مطلب موردنظر پیدا نشد.");

    return post;
  }

  async findPostBySlug(slug: string) {
    const post = await prisma.post.findFirst({
      where: {
        slug,
        status: "PUBLISHED",
        publishedAt: { not: null },
      },
      include: {
        author: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
      },
    });

    if (!post) throw notFound("مطلب موردنظر پیدا نشد.");

    return post;
  }

  async createPost(input: CreatePostInput) {
    await ensureTagsExist(input.tagIds);

    try {
      return await prisma.post.create({
        data: {
          authorId: input.authorId,
          title: input.title,
          slug: input.slug,
          excerpt: input.excerpt,
          content: input.content,
          coverImage: input.coverImage,
          mediaId: input.mediaId ?? null,
          status: input.status,
          publishedAt: input.status === "PUBLISHED" ? new Date() : null,
          tags: {
            create: input.tagIds.map((tagId) => ({
              tag: { connect: { id: tagId } },
            })),
          },
        },
        include: {
          tags: { include: { tag: true } },
        },
      });
    } catch (error) {
      handleUniqueError(error);
    }
  }

  async updatePost(id: string, input: UpdatePostInput) {
    const current = await prisma.post.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        publishedAt: true,
      },
    });

    if (!current) {
      throw notFound("مطلب موردنظر پیدا نشد.");
    }

    const nextStatus = input.status ?? current.status;

    const publishedAt =
      nextStatus !== "PUBLISHED"
        ? null
        : current.status === "PUBLISHED"
          ? current.publishedAt
          : new Date();

    if (input.tagIds !== undefined) {
      await ensureTagsExist(input.tagIds);
    }

    try {
      return await prisma.post.update({
        where: { id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.excerpt !== undefined ? { excerpt: input.excerpt } : {}),
          ...(input.content !== undefined ? { content: input.content } : {}),
          ...(input.coverImage !== undefined
            ? { coverImage: input.coverImage }
            : {}),
          ...(input.mediaId !== undefined
            ? { mediaId: input.mediaId }
            : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          ...(input.status !== undefined ? { publishedAt } : {}),
          ...(input.tagIds !== undefined
            ? {
                tags: {
                  deleteMany: {},
                  create: input.tagIds.map((tagId) => ({
                    tag: { connect: { id: tagId } },
                  })),
                },
              }
            : {}),
        },
        include: {
          tags: { include: { tag: true } },
        },
      });
    } catch (error) {
      handleUniqueError(error);
    }
  }

  async deletePost(id: string) {
    try {
      return await prisma.post.delete({
        where: { id },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2025")) {
        throw notFound("مطلب موردنظر پیدا نشد.");
      }

      throw error;
    }
  }

  async listTags() {
    return prisma.tag.findMany({
      orderBy: { name: "asc" },
    });
  }

  async createTag(input: CreateTagInput) {
    try {
      return await prisma.tag.create({
        data: input,
      });
    } catch (error) {
      handleUniqueError(error);
    }
  }

  async updateTag(id: string, input: UpdateTagInput) {
    try {
      return await prisma.tag.update({
        where: { id },
        data: input,
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2025")) {
        throw notFound("برچسب موردنظر پیدا نشد.");
      }

      handleUniqueError(error);
    }
  }

  async deleteTag(id: string) {
    try {
      return await prisma.tag.delete({
        where: { id },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2025")) {
        throw notFound("برچسب موردنظر پیدا نشد.");
      }

      throw error;
    }
  }

  async listPublicComments(postId: string, page: number, limit: number) {
    const where = {
      postId,
      status: "APPROVED" as const,
    };

    const [items, totalItems] = await prisma.$transaction([
      prisma.postComment.findMany({
        where,
        select: {
          id: true,
          name: true,
          content: true,
          createdAt: true,
          user: {
            select: { name: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.postComment.count({ where }),
    ]);

    return {
      items,
      pagination: createPagination(page, limit, totalItems),
    };
  }

  async createComment(input: CreateCommentInput) {
    const post = await prisma.post.findFirst({
      where: {
        id: input.postId,
        status: "PUBLISHED",
        publishedAt: { not: null },
      },
      select: { id: true },
    });

    if (!post) {
      throw notFound("مطلب منتشرشده موردنظر پیدا نشد.");
    }

    return prisma.postComment.create({
      data: {
        postId: input.postId,
        userId: input.userId,
        name: input.name,
        email: input.email,
        content: input.content,
        status: "PENDING",
      },
    });
  }

  async listAdminComments(input: ListCommentsInput) {
    const where = {
      ...(input.status ? { status: input.status } : {}),
      ...(input.postId ? { postId: input.postId } : {}),
    };

    const [items, totalItems] = await prisma.$transaction([
      prisma.postComment.findMany({
        where,
        include: {
          post: {
            select: { id: true, title: true, slug: true },
          },
          user: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (input.page - 1) * input.limit,
        take: input.limit,
      }),
      prisma.postComment.count({ where }),
    ]);

    return {
      items,
      pagination: createPagination(input.page, input.limit, totalItems),
    };
  }

  async updateCommentStatus(id: string, status: CommentStatus) {
    try {
      return await prisma.postComment.update({
        where: { id },
        data: { status },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2025")) {
        throw notFound("دیدگاه موردنظر پیدا نشد.");
      }

      throw error;
    }
  }

  async deleteComment(id: string) {
    try {
      return await prisma.postComment.delete({
        where: { id },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, "P2025")) {
        throw notFound("دیدگاه موردنظر پیدا نشد.");
      }

      throw error;
    }
  }
}
