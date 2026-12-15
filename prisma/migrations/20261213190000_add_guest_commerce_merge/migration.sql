-- CreateTable
CREATE TABLE "GuestCommerceMerge" (
    "id" TEXT NOT NULL,
    "operationId" TEXT NOT NULL,
    "payloadHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GuestCommerceMerge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GuestCommerceMerge_operationId_key" ON "GuestCommerceMerge"("operationId");

-- CreateIndex
CREATE INDEX "GuestCommerceMerge_userId_createdAt_idx" ON "GuestCommerceMerge"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "GuestCommerceMerge" ADD CONSTRAINT "GuestCommerceMerge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;