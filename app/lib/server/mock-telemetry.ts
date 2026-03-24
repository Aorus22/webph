import type { TelemetryPoint } from "~/lib/telemetry";

const MOCK_SENSOR_IDS = ["1042", "2043", "9001"];
const MOCK_MODE = true;

export function isMockMode(): boolean {
  return MOCK_MODE;
}

export function getMockSensorIds(): string[] {
  return MOCK_SENSOR_IDS;
}

export function buildMockHistory(sensorId: string, size = 30): TelemetryPoint[] {
  const now = Date.now();
  const items: TelemetryPoint[] = [];

  for (let i = size - 1; i >= 0; i -= 1) {
    items.push(
      createMockPoint(sensorId, {
        id: size - i,
        createdAt: new Date(now - i * 2 * 60 * 1000).toISOString(),
      }),
    );
  }

  return items;
}

export function nextMockPoint(sensorId: string): TelemetryPoint {
  return createMockPoint(sensorId, {
    id: Math.floor(Date.now() / 1000),
    createdAt: new Date().toISOString(),
  });
}

function createMockPoint(
  sensorId: string,
  seed: { id: number; createdAt: string },
): TelemetryPoint {
  const temp = round(randomBetween(27.8, 29.2), 2);
  const ph = round(randomBetween(5.2, 6.1), 2);
  const gas = round(randomBetween(300, 390), 1);
  const freshness = round(randomBetween(25, 75), 1);

  const lat = round(randomBetween(-6.2188, -6.1988), 6);
  const lng = round(randomBetween(106.8356, 106.8556), 6);

  const condition = freshness < 35 ? "Poor" : freshness < 65 ? "Fair" : "Good";
  const status = ph < 5.7 ? "Warning" : "Stable";

  return {
    id: seed.id,
    sensorId,
    ph,
    temp,
    gas,
    lat,
    lng,
    freshness,
    condition,
    status,
    createdAt: seed.createdAt,
  };
}

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function round(value: number, digits: number): number {
  const pow = 10 ** digits;
  return Math.round(value * pow) / pow;
}
