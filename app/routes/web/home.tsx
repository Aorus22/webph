import { type MetaFunction } from "react-router";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardLayout } from "~/components/dashboard-layout";
import { LocationMap } from "~/components/location-map";
import { Button } from "~/components/ui/button";
import type { TelemetryPoint } from "~/lib/telemetry";
import { useTelemetryStore } from "~/store/telemetry-store";

type HistoryResponse = {
  ok: boolean;
  mock: boolean;
  sensorId: string;
  availableSensors: string[];
  items: TelemetryPoint[];
};

export const meta: MetaFunction = () => {
  return [
    { title: "BioChest Dashboard" },
    { name: "description", content: "BioChest monitoring dashboard" },
  ];
}

export async function loader({ request }: import("react-router").LoaderFunctionArgs) {
  const { requireAuth } = await import("~/lib/server/auth-guard");
  await requireAuth(request);
  return null;
}

export default function Home() {
  const selectedSensorId = useTelemetryStore((state) => state.selectedSensorId);
  const historyBySensor = useTelemetryStore((state) => state.historyBySensor);
  const setSelectedSensorId = useTelemetryStore(
    (state) => state.setSelectedSensorId,
  );
  const setHistory = useTelemetryStore((state) => state.setHistory);
  const appendPoint = useTelemetryStore((state) => state.appendPoint);
  const pushToast = useTelemetryStore((state) => state.pushToast);

  const [loadingHistory, setLoadingHistory] = useState(true);
  const [apiMode, setApiMode] = useState<"MOCK" | "REAL">("REAL");
  const [availableSensors, setAvailableSensors] = useState<string[]>([
    "1042",
    "2043",
    "9001",
  ]);

  const [address, setAddress] = useState<string>("");

  const history = historyBySensor[selectedSensorId] ?? [];
  const latest = history.length > 0 ? history[history.length - 1] : null;

  useEffect(() => {
    if (!latest?.lat || !latest?.lng) return;

    const fetchAddress = async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latest.lat}&lon=${latest.lng}`,
          {
            headers: {
              "User-Agent": "BioChest-Monitoring-App",
            },
          }
        );
        if (response.ok) {
          const data = await response.json();
          setAddress(data.display_name || "Address not found");
        }
      } catch {
        setAddress("Error fetching address");
      }
    };

    const timer = setTimeout(fetchAddress, 1000); // Debounce to respect Nominatim rate limit
    return () => clearTimeout(timer);
  }, [latest?.lat, latest?.lng]);

  useEffect(() => {
    let cancelled = false;
    setLoadingHistory(true);

    void fetch(`/api/history/${selectedSensorId}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to load history ${response.status}`);
        }
        return (await response.json()) as HistoryResponse;
      })
      .then((json) => {
        if (cancelled || !json.ok) {
          return;
        }

        setApiMode(json.mock ? "MOCK" : "REAL");
        setHistory(selectedSensorId, json.items);

        if (json.availableSensors.length > 0) {
          setAvailableSensors((prev) => {
            const merged = new Set([...prev, ...json.availableSensors]);
            return Array.from(merged);
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          pushToast(`Gagal memuat history sensor ${selectedSensorId}`);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingHistory(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pushToast, selectedSensorId, setHistory]);

  useEffect(() => {
    const source = new EventSource("/api/stream");

    const onTelemetry = (event: Event) => {
      const message = event as MessageEvent<string>;

      try {
        const point = JSON.parse(message.data) as TelemetryPoint;
        appendPoint(point);
        pushToast(`Data baru untuk sensor ${point.sensorId}`);
      } catch {
        pushToast("Gagal parsing data SSE");
      }
    };

    source.addEventListener("telemetry", onTelemetry);
    source.addEventListener("connected", (event) => {
      const message = event as MessageEvent<string>;
      try {
        const data = JSON.parse(message.data) as { mock: boolean };
        setApiMode(data.mock ? "MOCK" : "REAL");
      } catch {
        // ignore
      }
    });
    source.onerror = () => {
      pushToast("Koneksi realtime terputus, sedang retry...");
    };

    return () => {
      source.removeEventListener("telemetry", onTelemetry);
      source.close();
    };
  }, [appendPoint, pushToast]);

  const temperatureData = useMemo(
    () =>
      history.slice(-24).map((item) => ({
        label: toLabel(item.createdAt),
        value: item.temp,
      })),
    [history],
  );

  const phData = useMemo(
    () =>
      history.slice(-24).map((item) => ({
        label: toLabel(item.createdAt),
        value: item.ph,
      })),
    [history],
  );

  const ammoniaData = useMemo(
    () =>
      history.slice(-24).map((item) => ({
        label: toLabel(item.createdAt),
        value: item.gas,
      })),
    [history],
  );

  const mapState = {
    latitude: latest?.lat ?? -7.5666,
    longitude: latest?.lng ?? 110.8167,
    zoom: 13,
    location: `BioChest ${selectedSensorId}`,
  };

  const metrics = {
    temperature: latest ? `${latest.temp.toFixed(2)}°C` : "-",
    temperatureStatus: latest?.status ?? "-",
    ph: latest ? latest.ph.toFixed(2) : "-",
    phStatus: latest?.status ?? "-",
    ammoniaGas: latest ? `${latest.gas.toFixed(2)} ppm` : "-",
    ammoniaStatus: latest ? (latest.gas > 50 ? "Unsafe" : "Safe") : "-",
    freshness: latest?.freshness ?? 0,
    degradationEta: latest ? etaByFreshness(latest.freshness) : "-",
    fishCondition: latest?.condition ?? "-",
    recommendation: latest
      ? latest.condition === "Poor"
        ? "Immediate quality inspection required."
        : "Monitoring normal."
      : "No data yet.",
  };

  return (
    <DashboardLayout>
      <header className="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              BioChest
            </h1>
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              {loadingHistory ? "Loading" : "Live"}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
              {apiMode}
            </span>
            <span className="text-2xl font-extrabold text-slate-900 sm:text-4xl">
              #{selectedSensorId}
            </span>
          </div>
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <span className="material-symbols-outlined text-base">developer_board</span>
            ESP32 Connected via Secure Gateway 4
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedSensorId}
            onChange={(event) => setSelectedSensorId(event.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 focus:border-slate-400 focus:outline-none"
          >
            {availableSensors.map((sensorId) => (
              <option key={sensorId} value={sensorId}>
                Sensor {sensorId}
              </option>
            ))}
          </select>
          <Button className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800">
            <span className="material-symbols-outlined mr-1.5 text-base">file_export</span>
            Export
          </Button>
        </div>
      </header>

      <section className="mb-6 grid grid-cols-1 gap-3 sm:mb-8 sm:gap-3 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Temperature"
          icon="thermometer"
          accent="text-red-500"
          value={
            <>
              <span className="text-3xl font-semibold text-slate-900">
                {metrics.temperature}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {metrics.temperatureStatus}
              </span>
            </>
          }
          chart={
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={temperatureData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          }
        />

        <MetricCard
          title="Ph Level"
          icon="science"
          accent="text-purple-500"
          value={
            <>
              <span className="text-3xl font-semibold text-slate-900">
                {metrics.ph}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {metrics.phStatus}
              </span>
            </>
          }
          chart={
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={phData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#a855f7"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          }
        />

        <MetricCard
          title="Ammonia Gas"
          icon="gas_meter"
          accent="text-amber-500"
          value={
            <>
              <span className="text-3xl font-semibold text-slate-900">
                {metrics.ammoniaGas}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {metrics.ammoniaStatus}
              </span>
            </>
          }
          chart={
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ammoniaData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          }
        />

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Fish Freshness
            </span>
            <span className="material-symbols-outlined text-slate-400">inventory_2</span>
          </div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-3xl font-semibold text-slate-900">
              {metrics.freshness.toFixed(1)}%
            </span>
            <span className="text-sm font-medium text-slate-600">
              {metrics.fishCondition}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100">
            <div
              className="h-1.5 rounded-full bg-slate-900"
              style={{ width: `${metrics.freshness}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Degradation expected in {metrics.degradationEta}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Temperature</h3>
            <Button
              size="sm"
              className="h-7 rounded-md bg-slate-900 px-2.5 text-xs font-medium text-white"
            >
              Live
            </Button>
          </div>
          <div className="relative h-52 w-full rounded-lg bg-slate-50 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={temperatureData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="temperatureFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                />
                <Tooltip
                  cursor={{
                    stroke: "#ef4444",
                    strokeOpacity: 0.35,
                    strokeWidth: 1,
                  }}
                  contentStyle={{
                    borderRadius: 6,
                    borderColor: "#e2e8f0",
                    fontSize: 12,
                  }}
                  labelStyle={{ fontWeight: 600 }}
                  formatter={(value) => [
                    `${Number(value).toFixed(2)}°C`,
                    "Temperature",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fill="url(#temperatureFill)"
                  dot={{ r: 2, strokeWidth: 0, fill: "#ef4444" }}
                  activeDot={{
                    r: 4,
                    fill: "#ef4444",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">pH Level</h3>
            <Button
              variant="outline"
              size="sm"
              className="h-7 rounded-md border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium"
            >
              Realtime
            </Button>
          </div>
          <div className="relative h-52 w-full rounded-lg bg-slate-50 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={phData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={34}
                />
                <Tooltip
                  cursor={{
                    stroke: "#a855f7",
                    strokeOpacity: 0.35,
                    strokeWidth: 1,
                  }}
                  contentStyle={{
                    borderRadius: 6,
                    borderColor: "#e2e8f0",
                    fontSize: 12,
                  }}
                  labelStyle={{ fontWeight: 600 }}
                  formatter={(value) => [Number(value).toFixed(2), "pH"]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#a855f7"
                  strokeWidth={2}
                  dot={{ r: 2, strokeWidth: 0, fill: "#a855f7" }}
                  activeDot={{ r: 4, fill: "#a855f7", stroke: "#fff", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-2 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-slate-900">GPS Location</h3>
            {address && (
              <p className="mt-1 text-sm text-slate-500 max-w-md">
                <span className="font-medium">Address:</span> {address}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <a
              href={`https://www.google.com/maps?q=${mapState.latitude},${mapState.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline"
            >
              Open in Google Maps
            </a>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
              {mapState.latitude.toFixed(4)}, {mapState.longitude.toFixed(4)}
            </span>
          </div>
        </div>
        <div className="h-64 overflow-hidden rounded-lg border border-slate-200 sm:h-72">
          <LocationMap
            latitude={mapState.latitude}
            longitude={mapState.longitude}
            zoom={mapState.zoom}
            location={mapState.location}
          />
        </div>
      </section>
    </DashboardLayout>
  );
}

function MetricCard({
  title,
  icon,
  accent,
  value,
  chart,
}: {
  title: string;
  icon: string;
  accent: string;
  value: ReactNode;
  chart: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {title}
        </span>
        <span className={`material-symbols-outlined ${accent} text-xl`}>{icon}</span>
      </div>
      <div className="mb-2 flex items-baseline gap-2">{value}</div>
      <div className="h-10 w-full">{chart}</div>
    </div>
  );
}

function toLabel(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function etaByFreshness(freshness: number): string {
  if (freshness > 75) {
    return "24h";
  }
  if (freshness > 55) {
    return "18h";
  }
  if (freshness > 35) {
    return "14h";
  }
  return "6h";
}
