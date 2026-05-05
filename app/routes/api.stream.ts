import type { LoaderFunctionArgs } from "react-router";
import type { Alert } from "@prisma/client";
import type { TelemetryPoint } from "~/lib/telemetry";
import {
  getMockSensorIds,
  isMockMode,
  nextMockPoint,
} from "~/lib/server/mock-telemetry";
import { subscribeTelemetry, subscribeAlert } from "~/lib/server/sse-bus";

const encoder = new TextEncoder();

export async function loader({ request }: LoaderFunctionArgs) {
  const { requireAuthApi } = await import("~/lib/server/auth-guard");
  await requireAuthApi(request);

  const url = new URL(request.url);
  const sensorIdFilter = url.searchParams.get("sensorId")?.trim() || null;
  const mockMode = isMockMode();

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const sendTelemetry = (entry: TelemetryPoint) => {
        if (sensorIdFilter && entry.sensorId !== sensorIdFilter) {
          return;
        }

        controller.enqueue(encoder.encode(`event: telemetry\n`));
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(entry)}\n\n`));
      };

      const sendAlert = (alert: Alert) => {
        if (sensorIdFilter && alert.sensorId !== sensorIdFilter) {
          return;
        }

        controller.enqueue(encoder.encode(`event: alert\n`));
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(alert)}\n\n`));
      };

      controller.enqueue(
        encoder.encode(
          `event: connected\ndata: ${JSON.stringify({
            ok: true,
            mock: mockMode,
            sensorIdFilter,
          })}\n\n`,
        ),
      );

      let cleanupTelemetry: (() => void) | undefined;
      let cleanupAlert: (() => void) | undefined;
      let interval: NodeJS.Timeout | undefined;
      let keepAlive: NodeJS.Timeout | undefined;

      if (mockMode) {
        const sensors = sensorIdFilter ? [sensorIdFilter] : getMockSensorIds();
        interval = setInterval(() => {
          for (const sensorId of sensors) {
            sendTelemetry(nextMockPoint(sensorId));
          }
        }, 5000);
      } else {
        cleanupTelemetry = subscribeTelemetry(sendTelemetry);
        cleanupAlert = subscribeAlert(sendAlert);
      }

      keepAlive = setInterval(() => {
        controller.enqueue(encoder.encode(`: ping\n\n`));
      }, 15000);

      request.signal.addEventListener("abort", () => {
        cleanupTelemetry?.();
        cleanupAlert?.();
        if (interval) {
          clearInterval(interval);
        }
        if (keepAlive) {
          clearInterval(keepAlive);
        }
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

