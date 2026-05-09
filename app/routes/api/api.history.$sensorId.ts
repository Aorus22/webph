import type { LoaderFunctionArgs } from "react-router";
import { fetchHistoryBySensor } from "~/lib/server/telemetry-db";
import { requireAuthApi } from "~/lib/server/auth-guard";
import { findAllDevices } from "~/lib/server/settings-db";

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAuthApi(request);

  const sensorId = params.sensorId?.trim();
  if (!sensorId) {
    return Response.json(
      { ok: false, error: "sensorId is required" },
      { status: 400 },
    );
  }

  const [dbItems, devices] = await Promise.all([
    fetchHistoryBySensor(sensorId),
    findAllDevices(),
  ]);

  const device = devices.find((d) => d.id === sensorId);

  return Response.json({
    ok: true,
    mock: false,
    sensorId,
    availableSensors: devices.map((d) => d.id),
    isActive: device?.isActive ?? false,
    items: dbItems,
  });
}
