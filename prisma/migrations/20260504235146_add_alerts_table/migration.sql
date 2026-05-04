-- CreateTable
CREATE TABLE "public"."users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'operator',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."thresholds" (
    "id" TEXT NOT NULL,
    "metric" TEXT NOT NULL,
    "min_warn" DOUBLE PRECISION NOT NULL,
    "max_warn" DOUBLE PRECISION NOT NULL,
    "min_crit" DOUBLE PRECISION NOT NULL,
    "max_crit" DOUBLE PRECISION NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "thresholds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."alerts" (
    "id" TEXT NOT NULL,
    "sensor_id" TEXT NOT NULL,
    "metric" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "threshold" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "alerts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "public"."users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "thresholds_metric_key" ON "public"."thresholds"("metric");

-- CreateIndex
CREATE INDEX "alerts_resolved_created_at_idx" ON "public"."alerts"("resolved", "created_at");

-- CreateIndex
CREATE INDEX "alerts_sensor_id_created_at_idx" ON "public"."alerts"("sensor_id", "created_at");
