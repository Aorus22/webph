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
  isActive: boolean;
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
  const [deviceActive, setDeviceActive] = useState(true);
  const [availableSensors, setAvailableSensors] = useState<string[]>([]);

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

    const timer = setTimeout(fetchAddress, 1000);
    return () => clearTimeout(timer);
  }, [latest?.lat, latest?.lng]);

  useEffect(() => {
    fetch("/api/devices")
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        const ids: string[] = (data.devices || []).map((d: any) => d.id);
        if (ids.length > 0) {
          setAvailableSensors(ids);
          if (!selectedSensorId) {
            setSelectedSensorId(ids[0]);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedSensorId) return;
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

        setDeviceActive(json.isActive);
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
  }, [pushToast, selectedSensorId, setHistory, setSelectedSensorId]);

  useEffect(() => {
    const source = new EventSource("/api/stream");

    const onTelemetry = (event: Event) => {
      const message = event as MessageEvent<string>;

      try {
        const point = JSON.parse(message.data) as TelemetryPoint;
        appendPoint(point);
      } catch {
        pushToast("Gagal parsing data SSE");
      }
    };

    source.addEventListener("telemetry", onTelemetry);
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
      history.slice(-100).map((item) => ({
        label: toLabel(item.createdAt),
        value: item.temp,
      })),
    [history],
  );

  const phData = useMemo(
    () =>
      history.slice(-100).map((item) => ({
        label: toLabel(item.createdAt),
        value: item.ph,
      })),
    [history],
  );

  const ammoniaData = useMemo(
    () =>
      history.slice(-100).map((item) => ({
        label: toLabel(item.createdAt),
        value: item.gas,
      })),
    [history],
  );

  const allSensorsLatest = useMemo(() => {
    return Object.entries(historyBySensor)
      .map(([sensorId, points]) => {
        const last = points[points.length - 1];
        return { sensorId, latest: last };
      })
      .filter((item) => item.latest);
  }, [historyBySensor]);

  const mapState = {
    latitude: latest?.lat ?? -7.5666,
    longitude: latest?.lng ?? 110.8167,
    zoom: 13,
    location: `BioChest ${selectedSensorId}`,
  };

  const metrics = {
    temperature: latest ? `${latest.temp.toFixed(2)}°C` : "-",
    temperatureStatus: latest ? getMetricStatus("temp", latest.temp) : { label: "-", color: "gray" },
    ph: latest ? latest.ph.toFixed(2) : "-",
    phStatus: latest ? getMetricStatus("ph", latest.ph) : { label: "-", color: "gray" },
    ammoniaGas: latest ? `${latest.gas.toFixed(2)} ppm` : "-",
    ammoniaStatus: latest ? getMetricStatus("gas", latest.gas) : { label: "-", color: "gray" },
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
      <header className="mb-5 flex flex-col justify-between gap-4 sm:mb-8 sm:gap-6 md:flex-row md:items-center">
        <div>
          <div className="mb-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#005f98] sm:text-5xl">
              BioChest #{selectedSensorId}
            </h1>
          </div>
          <div className="text-sm font-medium text-[#595c5e] sm:text-base">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">
                developer_board
              </span>
              <span>ESP32 Connected via Secure Gateway 4</span>
            </div>
            <span className={"mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-widest " + (deviceActive ? "bg-[#2aa7ff]/20 text-[#00253f]" : "bg-[#E5E9EF] text-[#9E9E9E]")}>
              <span className={"h-1.5 w-1.5 animate-pulse rounded-full " + (deviceActive ? "bg-[#2aa7ff]" : "bg-[#9E9E9E]")} />
              {loadingHistory ? "Loading" : deviceActive ? "Online" : "OFF"}
            </span>
          </div>
        </div>
        <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
          <select
            value={selectedSensorId}
            onChange={(event) => setSelectedSensorId(event.target.value)}
            className="h-auto min-w-0 rounded-full border border-[#cdd5dd] bg-white px-4 py-2.5 text-sm font-semibold text-[#2c2f31] sm:px-5 sm:py-3"
          >
            {availableSensors.map((sensorId) => (
              <option key={sensorId} value={sensorId}>
                Sensor {sensorId}
              </option>
            ))}
          </select>
          <Button className="flex h-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#005f98] to-[#2aa7ff] px-5 py-2.5 text-sm font-bold text-white shadow-xl shadow-[#005f98]/20 transition-all hover:scale-[1.02] active:scale-95 sm:px-8 sm:py-3">
            <span className="material-symbols-outlined">file_export</span>
            Export Data
          </Button>
        </div>
      </header>

      <section className="mb-5 grid grid-cols-1 gap-3 sm:mb-8 sm:gap-2 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Temperature"
          icon="thermometer"
          accent="text-[#005f98]"
          value={
            <div className="flex flex-col">
              <span className="text-4xl font-extrabold text-[#2c2f31]">
                {metrics.temperature}
              </span>
            </div>
          }
          status={metrics.temperatureStatus}
        />
        
        <MetricCard
          title="Ph Level"
          icon="science"
          accent="text-[#b31b25]"
          value={
            <div className="flex flex-col">
              <span className="text-4xl font-extrabold text-[#2c2f31]">
                {metrics.ph}
              </span>
            </div>
          }
          status={metrics.phStatus}
        />
        
        <MetricCard
          title="Ammonia Gas"
          icon="gas_meter"
          accent="text-[#f59e0b]"
          value={
            <div className="flex flex-col">
              <span className="text-4xl font-extrabold text-[#2c2f31]">
                {metrics.ammoniaGas}
              </span>
            </div>
          }
          status={metrics.ammoniaStatus}
        />

        <div className="group relative overflow-hidden rounded-xl border border-[#abadaf]/10 bg-white p-4 transition-shadow hover:shadow-lg sm:p-6">
          <div className="mb-4 flex items-start justify-between">
            <span className="text-[0.75rem] font-bold tracking-wider uppercase text-[#595c5e]">
              Fish freshness (Fish condition)
            </span>
            <span className="material-symbols-outlined text-[#29394e]">
              inventory_2
            </span>
          </div>
          <div className="mb-4 flex items-center justify-between">
            <span className="text-4xl font-extrabold text-[#2c2f31]">
              {metrics.freshness.toFixed(1)}%
            </span>
            <span className="text-sm font-bold text-[#005f98]">
              {metrics.fishCondition}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#e5e9eb]">
            <div
              className="h-2 rounded-full bg-[#2aa7ff]"
              style={{ width: `${metrics.freshness}%` }}
            />
          </div>
          <p className="mt-2 text-[0.65rem] font-medium text-[#595c5e]">
            Degradation expected in {metrics.degradationEta}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:gap-2 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#abadaf]/10 bg-white p-4 sm:p-6 lg:p-8">
          <div className="mb-5 flex items-center justify-between sm:mb-8">
            <h3 className="text-xl font-bold text-[#2c2f31] sm:text-2xl">
              Graphs: Temperature
            </h3>
          </div>
          <div className="relative h-56 w-full rounded-lg bg-[#f5f7f9]/30 p-2 sm:h-64 sm:p-4">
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
                    <stop offset="5%" stopColor="#005f98" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#005f98" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#abadaf"
                  strokeOpacity={0.2}
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                  domain={["dataMin - 1", "dataMax + 1"]}
                />
                <Tooltip
                  cursor={{
                    stroke: "#005f98",
                    strokeOpacity: 0.35,
                    strokeWidth: 1,
                  }}
                  contentStyle={{
                    borderRadius: 8,
                    borderColor: "#d9dde0",
                    fontSize: 12,
                  }}
                  labelStyle={{ fontWeight: 700 }}
                  formatter={(value) => [
                    `${Number(value).toFixed(2)}°C`,
                    "Temperature",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#005f98"
                  strokeWidth={3}
                  fill="url(#temperatureFill)"
                  dot={{ r: 2.5, strokeWidth: 0, fill: "#005f98" }}
                  activeDot={{
                    r: 5,
                    fill: "#005f98",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                  isAnimationActive={false}
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#abadaf]/10 bg-white p-4 sm:p-6 lg:p-8">
          <div className="mb-5 flex items-center justify-between sm:mb-8">
            <h3 className="text-xl font-bold text-[#2c2f31] sm:text-2xl">Graphs: Ph Level</h3>
          </div>
          <div className="relative h-56 w-full rounded-lg bg-[#f5f7f9]/30 p-2 sm:h-64 sm:p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={phData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="#abadaf"
                  strokeOpacity={0.2}
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  width={34}
                  domain={["dataMin - 0.3", "dataMax + 0.3"]}
                />
                <Tooltip
                  cursor={{
                    stroke: "#2aa7ff",
                    strokeOpacity: 0.35,
                    strokeWidth: 1,
                  }}
                  contentStyle={{
                    borderRadius: 8,
                    borderColor: "#d9dde0",
                    fontSize: 12,
                  }}
                  labelStyle={{ fontWeight: 700 }}
                  formatter={(value) => [Number(value).toFixed(2), "Ph"]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2aa7ff"
                  strokeWidth={3}
                  dot={{ r: 2.5, strokeWidth: 0, fill: "#2aa7ff" }}
                  activeDot={{ r: 5, fill: "#2aa7ff", stroke: "#fff", strokeWidth: 2 }}
                  isAnimationActive={false}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-2 grid grid-cols-1 gap-3 sm:gap-2">
        <div className="rounded-2xl border border-[#abadaf]/10 bg-white p-4 sm:p-6 lg:p-8">
          <div className="mb-5 flex items-center justify-between sm:mb-8">
            <h3 className="text-xl font-bold text-[#2c2f31] sm:text-2xl">Graphs: Ammonia Gas</h3>
          </div>
          <div className="relative h-56 w-full rounded-lg bg-[#f5f7f9]/30 p-2 sm:h-64 sm:p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={ammoniaData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="#abadaf"
                  strokeOpacity={0.2}
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                  domain={["dataMin - 5", "dataMax + 5"]}
                />
                <Tooltip
                  cursor={{
                    stroke: "#f59e0b",
                    strokeOpacity: 0.35,
                    strokeWidth: 1,
                  }}
                  contentStyle={{
                    borderRadius: 8,
                    borderColor: "#d9dde0",
                    fontSize: 12,
                  }}
                  labelStyle={{ fontWeight: 700 }}
                  formatter={(value) => [
                    `${Number(value).toFixed(2)} ppm`,
                    "Ammonia Gas",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ r: 2.5, strokeWidth: 0, fill: "#f59e0b" }}
                  activeDot={{ r: 5, fill: "#f59e0b", stroke: "#fff", strokeWidth: 2 }}
                  isAnimationActive={false}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-2 rounded-2xl border border-[#abadaf]/10 bg-white p-4 sm:p-6">
        <h3 className="mb-4 text-xl font-bold text-[#2c2f31] sm:text-2xl">
          All Sensors - Real-time Data
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#abadaf]/20 text-[0.7rem] font-bold uppercase tracking-wider text-[#595c5e]">
                <th className="pb-3 pr-4">Sensor</th>
                <th className="pb-3 pr-4">Temperature</th>
                <th className="pb-3 pr-4">pH Level</th>
                <th className="pb-3 pr-4">Ammonia Gas</th>
                <th className="pb-3 pr-4">Freshness</th>
                <th className="pb-3 pr-4">Condition</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {allSensorsLatest.map(({ sensorId, latest }) => (
                <tr key={sensorId} className="border-b border-[#abadaf]/10">
                  <td className="py-3 pr-4 font-bold text-[#005f98]">
                    BioChest #{sensorId}
                  </td>
                  <td className="py-3 pr-4">{latest.temp.toFixed(2)}°C</td>
                  <td className="py-3 pr-4">{latest.ph.toFixed(2)}</td>
                  <td className="py-3 pr-4">{latest.gas.toFixed(2)} ppm</td>
                  <td className="py-3 pr-4">{latest.freshness.toFixed(1)}%</td>
                  <td className="py-3 pr-4">{latest.condition}</td>
                  <td className="py-3">
                    <span className={`rounded-full px-2 py-0.5 text-[0.65rem] font-bold ${
                      latest.status === "Stable"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}>
                      {latest.status}
                    </span>
                  </td>
                </tr>
              ))}
              {allSensorsLatest.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-[#595c5e]">
                    No sensor data available yet. Waiting for data...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-2 rounded-2xl border border-[#abadaf]/10 bg-white p-4 sm:p-6">
        <div className="mb-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-xl font-bold text-[#2c2f31] sm:text-2xl">GPS + location</h3>
            {address && (
              <p className="mt-1 text-xs text-[#595c5e] max-w-md">
                <span className="font-bold">Address:</span> {address}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <a
              href={`https://www.google.com/maps?q=${mapState.latitude},${mapState.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[#005f98] hover:underline"
            >
              Open in Google Maps
            </a>
            <span className="rounded-full bg-[#005f98]/10 px-3 py-1 text-[0.6rem] font-bold tracking-widest uppercase text-[#005f98] sm:text-[0.65rem]">
              {mapState.latitude.toFixed(4)}, {mapState.longitude.toFixed(4)}
            </span>
          </div>
        </div>
        <div className="h-64 overflow-hidden rounded-xl border border-[#abadaf]/15 sm:h-80">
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
  status,
  value,
}: {
  title: string;
  icon: string;
  accent: string;
  status: { label: string; color: string };
  value: ReactNode;
}) {
  const statusStyles: Record<string, string> = {
    green: "bg-[#22c55e]/20 text-[#166534]",
    yellow: "bg-[#f59e0b]/20 text-[#92400e]",
    red: "bg-[#ef4444]/20 text-[#991b1b]",
    gray: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="group relative overflow-hidden rounded-xl border border-[#abadaf]/10 bg-white p-4 transition-shadow hover:shadow-lg sm:p-6">
      <div className="mb-4 flex items-start justify-between">
        <span className="text-[0.75rem] font-bold tracking-wider uppercase text-[#595c5e]">
          {title}
        </span>
        <span className={`material-symbols-outlined ${accent}`}>{icon}</span>
      </div>
      <div>{value}</div>
      <div className="mt-3">
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${statusStyles[status.color] || "bg-gray-100 text-gray-700"}`}>
          {status.label}
        </span>
      </div>
    </div>
  );
}

function getMetricStatus(
  metric: string,
  value: number,
): { label: string; color: string } {
  switch (metric) {
    case "temp":
      if (value <= 6) return { label: "Aktif", color: "green" };
      if (value <= 8) return { label: "Peringatan", color: "yellow" };
      return { label: "Critic", color: "red" };
    case "ph":
      if (value >= 6.5 && value <= 6.9) return { label: "Aktif", color: "green" };
      if (value >= 6.2 && value <= 7.3) return { label: "Peringatan", color: "yellow" };
      return { label: "Critic", color: "red" };
    case "gas":
      if (value <= 20) return { label: "Aktif", color: "green" };
      if (value <= 45) return { label: "Peringatan", color: "yellow" };
      return { label: "Critic", color: "red" };
    default:
      return { label: "-", color: "gray" };
  }
}

function toLabel(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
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
