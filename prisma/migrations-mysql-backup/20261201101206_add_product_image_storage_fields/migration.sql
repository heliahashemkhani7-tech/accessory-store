/*
  Warnings:

  - A unique constraint covering the columns `[fileId]` on the table `ProductImage` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `productimage` ADD COLUMN `fileId` VARCHAR(191) NULL,
    ADD COLUMN `thumbnailUrl` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `ProductImage_fileId_key` ON `ProductImage`(`fileId`);
