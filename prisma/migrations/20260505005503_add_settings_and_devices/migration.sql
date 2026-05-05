-- CreateTable
CREATE TABLE "public"."system_settings" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "orgName" TEXT NOT NULL DEFAULT 'Tanah Air Digital',
    "mainLocation" TEXT NOT NULL DEFAULT 'Warehouse A',
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Jakarta',
    "tempUnit" TEXT NOT NULL DEFAULT 'Celsius (°C)',
    "ammoniaUnit" TEXT NOT NULL DEFAULT 'ppm',
    "dateFormat" TEXT NOT NULL DEFAULT 'DD/MM/YYYY',
    "refreshInterval" INTEGER NOT NULL DEFAULT 30,
    "geofenceActive" BOOLEAN NOT NULL DEFAULT false,
    "geofenceRadius" DOUBLE PRECISION NOT NULL DEFAULT 500.0,
    "gpsUpdateInterval" INTEGER NOT NULL DEFAULT 5,
    "notifyEmail" BOOLEAN NOT NULL DEFAULT false,
    "notifyWhatsApp" BOOLEAN NOT NULL DEFAULT false,
    "notifyApp" BOOLEAN NOT NULL DEFAULT true,
    "notifySMS" BOOLEAN NOT NULL DEFAULT false,
    "notifySuhu" BOOLEAN NOT NULL DEFAULT true,
    "notifyPH" BOOLEAN NOT NULL DEFAULT true,
    "notifyAmmonia" BOOLEAN NOT NULL DEFAULT true,
    "notifyGPS" BOOLEAN NOT NULL DEFAULT true,
    "quietHoursActive" BOOLEAN NOT NULL DEFAULT false,
    "quietHoursFrom" TEXT NOT NULL DEFAULT '22:00',
    "quietHoursTo" TEXT NOT NULL DEFAULT '06:00',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."devices" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL DEFAULT 'Unknown',
    "refLat" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "refLng" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "firmware" TEXT NOT NULL DEFAULT '1.0.0',
    "last_ping" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "devices_pkey" PRIMARY KEY ("id")
);
