/*
  Warnings:

  - A unique constraint covering the columns `[orderId]` on the table `Shipment` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `Shipment_orderId_key` ON `Shipment`(`orderId`);
