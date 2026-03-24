-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "public"."TelemetryHistory" (
    "id" SERIAL NOT NULL,
    "sensorId" TEXT NOT NULL,
    "ph" DOUBLE PRECISION NOT NULL,
    "temp" DOUBLE PRECISION NOT NULL,
    "gas" DOUBLE PRECISION NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "freshness" DOUBLE PRECISION NOT NULL,
    "condition" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TelemetryHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TelemetryHistory_sensorId_createdAt_idx" ON "public"."TelemetryHistory"("sensorId", "createdAt");

