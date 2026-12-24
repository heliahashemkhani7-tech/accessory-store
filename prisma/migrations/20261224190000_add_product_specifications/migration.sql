CREATE TABLE "ProductSpecification" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductSpecification_pkey" PRIMARY KEY ("id"),

    CONSTRAINT "ProductSpecification_productId_fkey"
        FOREIGN KEY ("productId")
        REFERENCES "Product"("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE INDEX "ProductSpecification_productId_sortOrder_idx"
ON "ProductSpecification"("productId", "sortOrder");