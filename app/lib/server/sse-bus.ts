import type { TelemetryPoint } from "~/lib/telemetry";

type Listener = (entry: TelemetryPoint) => void;

const listeners = new Set<Listener>();

export function publishTelemetry(entry: TelemetryPoint): void {
  for (const listener of listeners) {
    listener(entry);
  }
}

export function subscribeTelemetry(listener: Listener): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}
