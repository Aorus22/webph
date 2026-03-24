import { create } from "zustand";
import type { TelemetryPoint } from "~/lib/telemetry";

type ToastMessage = {
  id: number;
  message: string;
};

type TelemetryStore = {
  historyBySensor: Record<string, TelemetryPoint[]>;
  selectedSensorId: string;
  toasts: ToastMessage[];
  setSelectedSensorId: (sensorId: string) => void;
  setHistory: (sensorId: string, items: TelemetryPoint[]) => void;
  appendPoint: (item: TelemetryPoint) => void;
  pushToast: (message: string) => void;
  removeToast: (id: number) => void;
};

const MAX_ITEMS_PER_SENSOR = 1000;
const MAX_TOASTS = 2;

export const useTelemetryStore = create<TelemetryStore>((set) => ({
  historyBySensor: {},
  selectedSensorId: "1042",
  toasts: [],
  setSelectedSensorId: (sensorId) => set({ selectedSensorId: sensorId }),
  setHistory: (sensorId, items) =>
    set((state) => ({
      historyBySensor: {
        ...state.historyBySensor,
        [sensorId]: dedupe(items).slice(-MAX_ITEMS_PER_SENSOR),
      },
    })),
  appendPoint: (item) =>
    set((state) => {
      const current = state.historyBySensor[item.sensorId] ?? [];
      const latest = current[current.length - 1];

      if (
        latest &&
        latest.ph === item.ph &&
        latest.temp === item.temp &&
        latest.gas === item.gas &&
        latest.lat === item.lat &&
        latest.lng === item.lng &&
        latest.freshness === item.freshness &&
        latest.condition === item.condition &&
        latest.status === item.status
      ) {
        return state;
      }

      return {
        historyBySensor: {
          ...state.historyBySensor,
          [item.sensorId]: [...current, item].slice(-MAX_ITEMS_PER_SENSOR),
        },
      };
    }),
  pushToast: (message) =>
    set((state) => {
      const next = [...state.toasts, { id: Date.now() + Math.random(), message }];
      return { toasts: next.slice(-MAX_TOASTS) };
    }),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));

function dedupe(items: TelemetryPoint[]): TelemetryPoint[] {
  const result: TelemetryPoint[] = [];
  for (const item of items) {
    const latest = result[result.length - 1];
    if (
      latest &&
      latest.ph === item.ph &&
      latest.temp === item.temp &&
      latest.gas === item.gas &&
      latest.lat === item.lat &&
      latest.lng === item.lng &&
      latest.freshness === item.freshness &&
      latest.condition === item.condition &&
      latest.status === item.status
    ) {
      continue;
    }
    result.push(item);
  }
  return result;
}
