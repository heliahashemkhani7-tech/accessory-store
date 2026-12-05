import { NextRequest } from "next/server";
import { mediaModule } from "@/features/media/media.module";
import {
  deleteMediaSchema,
  uploadMediaSchema,
} from "@/features/media/presentation/schemas/upload-media.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const formData = await request.formData();
  const file = formData.get("file");
  const folder = formData.get("folder");

  if (!(file instanceof File)) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "A valid image file is required.",
      statusCode: 400,
    });
  }

  const validation = uploadMediaSchema.safeParse({
    fileName: file.name,
    mimeType: file.type,
    size: file.size,
    folder: typeof folder === "string" ? folder : undefined,
  });

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Invalid image file. Supported formats: JPEG, PNG, WebP and AVIF. Maximum size: 5 MB.",
      statusCode: 400,
    });
  }

  const uploadedMedia = await mediaModule.upload.execute({
    file: Buffer.from(await file.arrayBuffer()),
    fileName: validation.data.fileName,
    folder: `/accessory-store/${validation.data.folder ?? "products"}`,
  });

  return successResponse(
    uploadedMedia,
    "Media uploaded successfully.",
    201,
  );
});

export const DELETE = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const body = await request.json();
  const validation = deleteMediaSchema.safeParse(body);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "A valid file ID is required.",
      statusCode: 400,
    });
  }

  await mediaModule.delete.execute(validation.data.fileId);

  return successResponse(null, "Media deleted successfully.");
});