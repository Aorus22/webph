import type { LoaderFunctionArgs } from "react-router";
import {
  buildMockHistory,
  getMockSensorIds,
  isMockMode,
} from "~/lib/server/mock-telemetry";
import { fetchHistoryBySensor } from "~/lib/server/telemetry-db";
import { requireAuthApi } from "~/lib/server/auth-guard";

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAuthApi(request);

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

