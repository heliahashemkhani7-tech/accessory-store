-- CreateTable
CREATE TABLE "ShipmentTrackingHistory" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "changedById" TEXT NOT NULL,
    "oldTrackingCode" TEXT,
    "newTrackingCode" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShipmentTrackingHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ShipmentTrackingHistory_shipmentId_createdAt_idx" ON "ShipmentTrackingHistory"("shipmentId", "createdAt");

-- CreateIndex
CREATE INDEX "ShipmentTrackingHistory_changedById_idx" ON "ShipmentTrackingHistory"("changedById");

-- AddForeignKey
ALTER TABLE "ShipmentTrackingHistory" ADD CONSTRAINT "ShipmentTrackingHistory_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShipmentTrackingHistory" ADD CONSTRAINT "ShipmentTrackingHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;