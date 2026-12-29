CREATE TABLE "CategorySizeGuide" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "instructions" TEXT,
    "imageUrl" TEXT,
    "columns" JSONB NOT NULL,
    "rows" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CategorySizeGuide_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CategorySizeGuide_categoryId_key"
ON "CategorySizeGuide"("categoryId");

ALTER TABLE "CategorySizeGuide"
ADD CONSTRAINT "CategorySizeGuide_categoryId_fkey"
FOREIGN KEY ("categoryId") REFERENCES "Category"("id")
ON DELETE CASCADE ON UPDATE CASCADE;