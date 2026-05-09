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

export function nextMockPoint(sensorId: string, coords?: { lat: number; lng: number }): TelemetryPoint {
  return createMockPoint(sensorId, {
    id: Math.floor(Date.now() / 1000),
    createdAt: new Date().toISOString(),
  }, coords);
}

function createMockPoint(
  sensorId: string,
  seed: { id: number; createdAt: string },
  coords?: { lat: number; lng: number },
): TelemetryPoint {
  const temp = round(randomBetween(2.0, 8.0), 2); // Colder is better for fish
  const ph = round(randomBetween(6.0, 7.5), 2);   // Neutral pH is better
  const gas = round(randomBetween(5.0, 60.0), 1); // Low ammonia is better

  // Freshness calculation based on these 3 factors
  // Temp ideal: 4C, Ph ideal: 6.8, Gas ideal: < 20
  const tempPenalty = Math.abs(temp - 4) * 5;
  const phPenalty = Math.abs(ph - 6.8) * 15;
  const gasPenalty = gas > 20 ? (gas - 20) * 0.8 : 0;
  
  const freshnessBase = 100 - (tempPenalty + phPenalty + gasPenalty);
  const freshness = round(Math.max(0, Math.min(100, freshnessBase)), 1);

  const lat = coords ? coords.lat : round(randomBetween(-7.5800, -7.5500), 6);
  const lng = coords ? coords.lng : round(randomBetween(110.8000, 110.8300), 6);

  const condition = freshness > 80 ? "Excellent" : freshness > 60 ? "Good" : freshness > 40 ? "Fair" : "Poor";
  const status = freshness < 50 || gas > 50 || temp > 10 ? "Warning" : "Stable";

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
