-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "badges" TEXT[] DEFAULT ARRAY[]::TEXT[];
