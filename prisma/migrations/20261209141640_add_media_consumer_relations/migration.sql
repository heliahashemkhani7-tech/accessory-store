-- AlterTable
ALTER TABLE "Banner" ADD COLUMN     "mediaId" TEXT;

-- AlterTable
ALTER TABLE "Brand" ADD COLUMN     "mediaId" TEXT;

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "mediaId" TEXT;

-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "mediaId" TEXT;

-- AlterTable
ALTER TABLE "ProductImage" ADD COLUMN     "mediaId" TEXT;

-- AlterTable
ALTER TABLE "Setting" ADD COLUMN     "mediaId" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "avatarMediaId" TEXT;

-- CreateIndex
CREATE INDEX "Banner_mediaId_idx" ON "Banner"("mediaId");

-- CreateIndex
CREATE INDEX "Brand_mediaId_idx" ON "Brand"("mediaId");

-- CreateIndex
CREATE INDEX "Category_mediaId_idx" ON "Category"("mediaId");

-- CreateIndex
CREATE INDEX "Post_mediaId_idx" ON "Post"("mediaId");

-- CreateIndex
CREATE INDEX "ProductImage_mediaId_idx" ON "ProductImage"("mediaId");

-- CreateIndex
CREATE INDEX "Setting_mediaId_idx" ON "Setting"("mediaId");

-- CreateIndex
CREATE INDEX "User_avatarMediaId_idx" ON "User"("avatarMediaId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_avatarMediaId_fkey" FOREIGN KEY ("avatarMediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Brand" ADD CONSTRAINT "Brand_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Banner" ADD CONSTRAINT "Banner_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Setting" ADD CONSTRAINT "Setting_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Backfill existing media references
-- Legacy URL and fileId fields are intentionally preserved.

-- Product images: ImageKit storageKey -> Media.id
UPDATE "ProductImage" AS pi
SET "mediaId" = m."id"
FROM "Media" AS m
WHERE pi."fileId" = m."storageKey"
  AND pi."mediaId" IS NULL;

-- Banners: image URL -> Media.id
UPDATE "Banner" AS b
SET "mediaId" = m."id"
FROM "Media" AS m
WHERE b."image" = m."url"
  AND b."mediaId" IS NULL
  AND (
    SELECT COUNT(*)
    FROM "Media" AS m2
    WHERE m2."url" = b."image"
  ) = 1;

-- Categories: image URL -> Media.id
UPDATE "Category" AS c
SET "mediaId" = m."id"
FROM "Media" AS m
WHERE c."image" = m."url"
  AND c."mediaId" IS NULL
  AND (
    SELECT COUNT(*)
    FROM "Media" AS m2
    WHERE m2."url" = c."image"
  ) = 1;

-- Brands: logo URL -> Media.id
UPDATE "Brand" AS b
SET "mediaId" = m."id"
FROM "Media" AS m
WHERE b."logo" = m."url"
  AND b."mediaId" IS NULL
  AND (
    SELECT COUNT(*)
    FROM "Media" AS m2
    WHERE m2."url" = b."logo"
  ) = 1;

-- Blog posts: coverImage URL -> Media.id
UPDATE "Post" AS p
SET "mediaId" = m."id"
FROM "Media" AS m
WHERE p."coverImage" = m."url"
  AND p."mediaId" IS NULL
  AND (
    SELECT COUNT(*)
    FROM "Media" AS m2
    WHERE m2."url" = p."coverImage"
  ) = 1;

-- User avatars: image URL -> Media.id
UPDATE "User" AS u
SET "avatarMediaId" = m."id"
FROM "Media" AS m
WHERE u."image" = m."url"
  AND u."avatarMediaId" IS NULL
  AND (
    SELECT COUNT(*)
    FROM "Media" AS m2
    WHERE m2."url" = u."image"
  ) = 1;

-- Store logo: JSON string URL -> Media.id
UPDATE "Setting" AS s
SET "mediaId" = m."id"
FROM "Media" AS m
WHERE s."key" = 'store.logo'
  AND s."value" = to_jsonb(m."url")
  AND s."mediaId" IS NULL
  AND (
    SELECT COUNT(*)
    FROM "Media" AS m2
    WHERE m2."url" = m."url"
  ) = 1;
