import type { LoaderFunctionArgs } from "react-router";
import {
  buildMockHistory,
  getMockSensorIds,
  isMockMode,
} from "~/lib/server/mock-telemetry";
import { fetchHistoryBySensor } from "~/lib/server/telemetry-db";

export async function loader({ params }: LoaderFunctionArgs) {
  const sensorId = params.sensorId?.trim();
  if (!sensorId) {
    return Response.json(
      { ok: false, error: "sensorId is required" },
      { status: 400 },
    );
  }

  const items = isMockMode()
    ? buildMockHistory(sensorId)
    : await fetchHistoryBySensor(sensorId);

  return Response.json({
    ok: true,
    mock: isMockMode(),
    sensorId,
    availableSensors: isMockMode() ? getMockSensorIds() : [sensorId],
    items,
  });
}

