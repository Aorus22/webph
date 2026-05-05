import type { TelemetryPoint } from "~/lib/telemetry";
import type { Alert } from "@prisma/client";

type TelemetryListener = (entry: TelemetryPoint) => void;
type AlertListener = (alert: Alert) => void;

const telemetryListeners = new Set<TelemetryListener>();
const alertListeners = new Set<AlertListener>();

export function publishTelemetry(entry: TelemetryPoint): void {
  for (const listener of telemetryListeners) {
    listener(entry);
  }
}

export function subscribeTelemetry(listener: TelemetryListener): () => void {
  telemetryListeners.add(listener);

  return () => {
    telemetryListeners.delete(listener);
  };
}

export function publishAlert(alert: Alert): void {
  for (const listener of alertListeners) {
    listener(alert);
  }
}

export function subscribeAlert(listener: AlertListener): () => void {
  alertListeners.add(listener);

  return () => {
    alertListeners.delete(listener);
  };
}
