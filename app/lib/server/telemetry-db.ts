import type { TelemetryPayload, TelemetryPoint } from "~/lib/telemetry";
import { isTelemetryChanged } from "~/lib/telemetry";
import { getPrisma } from "~/lib/server/prisma";

export async function fetchHistoryBySensor(sensorId: string): Promise<TelemetryPoint[]> {
  const prisma = getPrisma();

  const rows = await prisma.telemetryHistory.findMany({
    where: { sensorId },
    orderBy: { createdAt: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    sensorId: row.sensorId,
    ph: row.ph,
    temp: row.temp,
    gas: row.gas,
    lat: row.lat,
    lng: row.lng,
    freshness: row.freshness,
    condition: row.condition,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function fetchLatestTelemetryForAllSensors(): Promise<TelemetryPoint[]> {
  const prisma = getPrisma();

  // Get unique sensorIds
  const sensors = await prisma.telemetryHistory.findMany({
    distinct: ["sensorId"],
    select: { sensorId: true },
  });

  // Fetch latest point for each sensor
  const results = await Promise.all(
    sensors.map((s) =>
      prisma.telemetryHistory.findFirst({
        where: { sensorId: s.sensorId },
        orderBy: { createdAt: "desc" },
      }),
    ),
  );

  return results
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .map((row) => ({
      id: row.id,
      sensorId: row.sensorId,
      ph: row.ph,
      temp: row.temp,
      gas: row.gas,
      lat: row.lat,
      lng: row.lng,
      freshness: row.freshness,
      condition: row.condition,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
    }));
}

export async function insertTelemetryIfChanged(
  sensorId: string,
  payload: TelemetryPayload,
): Promise<{ stored: boolean; entry: TelemetryPoint | null }> {
  const prisma = getPrisma();

  const latest = await prisma.telemetryHistory.findFirst({
    where: { sensorId },
    orderBy: { createdAt: "desc" },
  });

  if (latest) {
    const previousPayload: TelemetryPayload = {
      ph: latest.ph,
      temp: latest.temp,
      gas: latest.gas,
      lat: latest.lat,
      lng: latest.lng,
      freshness: latest.freshness,
      condition: latest.condition,
      status: latest.status,
    };

    if (!isTelemetryChanged(previousPayload, payload)) {
      return { stored: false, entry: null };
    }
  }

  const row = await prisma.telemetryHistory.create({
    data: {
      sensorId,
      ...payload,
    },
  });

  return {
    stored: true,
    entry: {
      id: row.id,
      sensorId: row.sensorId,
      ph: row.ph,
      temp: row.temp,
      gas: row.gas,
      lat: row.lat,
      lng: row.lng,
      freshness: row.freshness,
      condition: row.condition,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
    },
  };
}
