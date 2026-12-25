import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { fileTypeFromBuffer } from "file-type";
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

export const GET = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const search = request.nextUrl.searchParams.get("search")?.trim().slice(0, 100);

  return successResponse(await mediaModule.list(search || undefined));
});
export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAdmin();

  const formData = await request.formData();
  const file = formData.get("file");
  const folder = formData.get("folder");
  const alt = formData.get("alt");

  if (!(file instanceof File)) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "انتخاب یک فایل تصویر معتبر الزامی است.",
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
      message:
        "فایل تصویر معتبر نیست. فرمت‌های مجاز: JPEG، PNG، WebP و AVIF. حداکثر حجم فایل: ۵ مگابایت.",
      statusCode: 400,
    });
  }

  const fileBuffer = Buffer.from(await file.arrayBuffer());
  const detectedFileType = await fileTypeFromBuffer(fileBuffer);

  const supportedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ];

  if (
    !detectedFileType ||
    !supportedMimeTypes.includes(detectedFileType.mime) ||
    detectedFileType.mime !== validation.data.mimeType
  ) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message:
        "محتوای واقعی فایل با فرمت اعلام‌شده تصویر مطابقت ندارد.",
      statusCode: 400,
    });
  }

  const uploadedMedia = await mediaModule.upload.execute({
    file: fileBuffer,
    fileName: validation.data.fileName,
    folder: `/accessory-store/${validation.data.folder ?? "products"}`,
    uploadedById: session.user.id,
    mimeType: detectedFileType.mime,
    alt: typeof alt === "string" ? alt : null,
  });

  return successResponse(uploadedMedia, "تصویر با موفقیت بارگذاری شد.", 201);
});

export const DELETE = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const body = await parseJsonBody(request);
  const validation = deleteMediaSchema.safeParse(body);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "شناسه فایل معتبر الزامی است.",
      statusCode: 400,
    });
  }

  await mediaModule.delete.execute(validation.data.fileId);

  return successResponse(null, "تصویر با موفقیت حذف شد.");
});
