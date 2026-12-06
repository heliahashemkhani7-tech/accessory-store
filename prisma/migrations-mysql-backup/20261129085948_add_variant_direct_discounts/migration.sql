-- AlterTable
ALTER TABLE `productvariant` ADD COLUMN `discountEndsAt` DATETIME(3) NULL,
    ADD COLUMN `discountIsActive` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `discountPrice` DECIMAL(12, 0) NULL,
    ADD COLUMN `discountStartsAt` DATETIME(3) NULL;
