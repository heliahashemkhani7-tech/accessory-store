-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "estimatedDeliveryMaxDays" INTEGER,
ADD COLUMN     "estimatedDeliveryMinDays" INTEGER;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "preparationMaxDays" INTEGER NOT NULL DEFAULT 2,
ADD COLUMN     "preparationMinDays" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "ShippingMethod" ADD COLUMN     "deliveryMaxDays" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN     "deliveryMinDays" INTEGER NOT NULL DEFAULT 1;
