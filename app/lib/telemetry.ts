export type TelemetryPayload = {
  ph: number;
  temp: number;
  gas: number;
  lat: number;
  lng: number;
  freshness: number;
  condition: string;
  status: string;
};

export type TelemetryPoint = TelemetryPayload & {
  id: number;
  sensorId: string;
  createdAt: string;
};

const payloadKeys: (keyof TelemetryPayload)[] = [
  "ph",
  "temp",
  "gas",
  "lat",
  "lng",
  "freshness",
  "condition",
  "status",
];

export function parseTelemetryPayload(input: unknown): TelemetryPayload | null {
  if (!input || typeof input !== "object") {
    return null;
  }

  const data = input as Record<string, unknown>;
  const ph = toFiniteNumber(data.ph);
  const temp = toFiniteNumber(data.temp);
  const gas = toFiniteNumber(data.gas);
  const lat = toFiniteNumber(data.lat);
  const lng = toFiniteNumber(data.lng);
  const freshness = toFiniteNumber(data.freshness);
  const condition = toNonEmptyString(data.condition);
  const status = toNonEmptyString(data.status);

  if (
    ph === null ||
    temp === null ||
    gas === null ||
    lat === null ||
    lng === null ||
    freshness === null ||
    condition === null ||
    status === null
  ) {
    return null;
  }

  return {
    ph,
    temp,
    gas,
    lat,
    lng,
    freshness,
    condition,
    status,
  };
}

export function isTelemetryChanged(
  prev: TelemetryPayload,
  next: TelemetryPayload,
): boolean {
  return payloadKeys.some((key) => prev[key] !== next[key]);
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
}

function toNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  if (!normalized) {
    return null;
  }

  return normalized;
}
