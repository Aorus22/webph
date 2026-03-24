import { useEffect } from "react";
import { useTelemetryStore } from "~/store/telemetry-store";

export function ToastStack() {
  const toasts = useTelemetryStore((state) => state.toasts);
  const removeToast = useTelemetryStore((state) => state.removeToast);

  useEffect(() => {
    if (toasts.length === 0) {
      return;
    }

    const timers = toasts.map((toast) =>
      setTimeout(() => {
        removeToast(toast.id);
      }, 2500),
    );

    return () => {
      for (const timer of timers) {
        clearTimeout(timer);
      }
    };
  }, [toasts, removeToast]);

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[9999] flex w-[320px] flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="rounded-lg border border-[#2aa7ff]/25 bg-white/95 px-4 py-3 text-sm font-semibold text-[#2c2f31] shadow-lg shadow-[#005f98]/15 backdrop-blur"
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}

