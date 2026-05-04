import type { ActionFunctionArgs } from "react-router";
import { parseTelemetryPayload } from "~/lib/telemetry";
import { insertTelemetryIfChanged } from "~/lib/server/telemetry-db";
import { isMockMode } from "~/lib/server/mock-telemetry";
import { publishTelemetry } from "~/lib/server/sse-bus";
import { processTelemetryAlerts } from "~/lib/server/threshold-engine";

export async function action({ request, params }: ActionFunctionArgs) {
  const sensorId = params.sensorId?.trim();
  if (!sensorId) {
    return Response.json(
      { ok: false, error: "sensorId is required" },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: "invalid JSON body" },
      { status: 400 },
    );
  }

  const payload = parseTelemetryPayload(body);
  if (!payload) {
    return Response.json(
      { ok: false, error: "invalid telemetry payload" },
      { status: 400 },
    );
  }

  if (isMockMode()) {
    return Response.json({
      ok: true,
      stored: false,
      reason: "mock-mode-enabled",
    });
  }

  const result = await insertTelemetryIfChanged(sensorId, payload);
  if (result.stored && result.entry) {
    publishTelemetry(result.entry);
    // Trigger threshold engine
    await processTelemetryAlerts(result.entry);
  }

  return Response.json({
    ok: true,
    stored: result.stored,
    entry: result.entry,
  });
}

