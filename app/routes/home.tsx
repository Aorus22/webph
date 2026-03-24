import type { Route } from "./+types/home";
import { useState } from "react";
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

export function meta({}: Route.MetaArgs) {
  return [
    { title: "BioBox #1042 - Dashboard" },
    { name: "description", content: "BioBox monitoring dashboard" },
  ];
}

export default function Home() {
  const [metrics] = useState({
    temperature: "28.4°C",
    temperatureStatus: "Stable",
    ph: "5.59",
    phStatus: "Warning",
    freshness: 45,
    degradationEta: "14h",
    fishCondition: "Poor",
    recommendation: "Immediate quality inspection required.",
  });

  const [temperatureData] = useState([
    { label: "06:00", value: 27.8 },
    { label: "08:00", value: 28.2 },
    { label: "10:00", value: 28.6 },
    { label: "12:00", value: 28.3 },
    { label: "14:00", value: 28.4 },
    { label: "16:00", value: 28.7 },
    { label: "NOW", value: 28.4 },
  ]);

  const [phData] = useState([
    { label: "-10m", value: 6.18 },
    { label: "-8m", value: 6.05 },
    { label: "-6m", value: 5.92 },
    { label: "-5m", value: 5.78 },
    { label: "-3m", value: 5.66 },
    { label: "-2m", value: 5.61 },
    { label: "LIVE", value: 5.59 },
  ]);

  const [mapState] = useState({
    latitude: -6.2088,
    longitude: 106.8456,
    zoom: 13,
    location: "Warehouse A",
  });

  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#005f98]">
              BioBox #1042
            </h1>
            <span className="flex items-center gap-1 rounded-full bg-[#2aa7ff]/20 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-widest text-[#00253f]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2aa7ff]" />
              Online
            </span>
          </div>
          <p className="flex items-center gap-2 font-medium text-[#595c5e]">
            <span className="material-symbols-outlined text-sm">
              developer_board
            </span>
            ESP32 Connected via Secure Gateway 4
          </p>
        </div>
        <Button className="flex h-auto items-center gap-2 rounded-full bg-gradient-to-r from-[#005f98] to-[#2aa7ff] px-8 py-3 font-bold text-white shadow-xl shadow-[#005f98]/20 transition-all hover:scale-[1.02] active:scale-95">
          <span className="material-symbols-outlined">file_export</span>
          Export Data
        </Button>
      </header>

      <section className="mb-8 grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4">
        <div className="group relative overflow-hidden rounded-xl border border-[#abadaf]/10 bg-white p-6 transition-shadow hover:shadow-lg">
          <div className="mb-4 flex items-start justify-between">
            <span className="text-[0.75rem] font-bold tracking-wider uppercase text-[#595c5e]">
              Temperature
            </span>
            <span className="material-symbols-outlined text-[#005f98]">
              thermometer
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-[#2c2f31]">
              {metrics.temperature}
            </span>
            <span className="rounded bg-[#005f98]/10 px-2 py-0.5 text-xs font-medium text-[#005f98]">
              {metrics.temperatureStatus}
            </span>
          </div>
          <div className="mt-8 h-12 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={temperatureData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#005f98"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-[#abadaf]/10 bg-white p-6 transition-shadow hover:shadow-lg">
          <div className="mb-4 flex items-start justify-between">
            <span className="text-[0.75rem] font-bold tracking-wider uppercase text-[#595c5e]">
              pH Level
            </span>
            <span className="material-symbols-outlined text-[#b31b25]">
              science
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-[#2c2f31]">
              {metrics.ph}
            </span>
            <span className="rounded bg-[#fb5151]/20 px-2 py-0.5 text-xs font-medium text-[#b31b25]">
              {metrics.phStatus}
            </span>
          </div>
          <div className="mt-8 h-12 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={phData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#b31b25"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-[#abadaf]/10 bg-white p-6 transition-shadow hover:shadow-lg">
          <div className="mb-4 flex items-start justify-between">
            <span className="text-[0.75rem] font-bold tracking-wider uppercase text-[#595c5e]">
              Fish Freshness
            </span>
            <span className="material-symbols-outlined text-[#29394e]">
              inventory_2
            </span>
          </div>
          <div className="mb-4">
            <span className="text-3xl font-extrabold text-[#2c2f31]">
              {metrics.freshness}%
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

        <div className="group relative overflow-hidden rounded-xl border border-[#abadaf]/10 bg-white p-6 transition-shadow hover:shadow-lg">
          <div className="mb-4 flex items-start justify-between">
            <span className="text-[0.75rem] font-bold tracking-wider uppercase text-[#595c5e]">
              Fish Condition
            </span>
            <span className="material-symbols-outlined text-[#595c5e]">
              set_meal
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-extrabold text-[#2c2f31]">
              {metrics.fishCondition}
            </span>
            <div className="h-3 w-3 animate-pulse rounded-full bg-[#fb5151]" />
          </div>
          <p className="mt-4 text-[0.65rem] leading-relaxed text-[#595c5e]">
            System recommendation: {metrics.recommendation}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#abadaf]/10 bg-white p-8">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="text-xl font-bold text-[#2c2f31]">
              Temperature History
            </h3>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-auto rounded bg-[#f5f7f9] px-3 py-1 text-[0.7rem] font-bold uppercase"
              >
                1H
              </Button>
              <Button
                size="sm"
                className="h-auto rounded bg-[#005f98] px-3 py-1 text-[0.7rem] font-bold uppercase text-white"
              >
                24H
              </Button>
            </div>
          </div>
          <div className="relative h-64 w-full rounded-lg bg-[#f5f7f9]/30 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={temperatureData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="temperatureFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#005f98" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#005f98" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#abadaf" strokeOpacity={0.2} strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[27, 29.5]}
                  tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                />
                <Tooltip
                  cursor={{ stroke: "#005f98", strokeOpacity: 0.35, strokeWidth: 1 }}
                  contentStyle={{ borderRadius: 8, borderColor: "#d9dde0", fontSize: 12 }}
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
                  dot={{ r: 3, strokeWidth: 0, fill: "#005f98" }}
                  activeDot={{ r: 5, fill: "#005f98", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#abadaf]/10 bg-white p-8">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="text-xl font-bold text-[#2c2f31]">pH Level Analysis</h3>
            <Button
              variant="outline"
              size="sm"
              className="h-auto rounded bg-[#f5f7f9] px-3 py-1 text-[0.7rem] font-bold uppercase"
            >
              Real-time
            </Button>
          </div>
          <div className="relative h-64 w-full rounded-lg bg-[#f5f7f9]/30 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={phData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#abadaf" strokeOpacity={0.2} strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[5.4, 6.3]}
                  tick={{ fill: "#595c5e", fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  width={34}
                />
                <Tooltip
                  cursor={{ stroke: "#2aa7ff", strokeOpacity: 0.35, strokeWidth: 1 }}
                  contentStyle={{ borderRadius: 8, borderColor: "#d9dde0", fontSize: 12 }}
                  labelStyle={{ fontWeight: 700 }}
                  formatter={(value) => [Number(value).toFixed(2), "pH"]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2aa7ff"
                  strokeWidth={3}
                  dot={{ r: 3, strokeWidth: 0, fill: "#2aa7ff" }}
                  activeDot={{ r: 5, fill: "#2aa7ff", stroke: "#fff", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-2 rounded-2xl border border-[#abadaf]/10 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-bold text-[#2c2f31]">Location Map</h3>
          <span className="rounded-full bg-[#005f98]/10 px-3 py-1 text-[0.65rem] font-bold tracking-widest uppercase text-[#005f98]">
            {mapState.latitude.toFixed(4)}, {mapState.longitude.toFixed(4)}
          </span>
        </div>
        <div className="h-80 overflow-hidden rounded-xl border border-[#abadaf]/15">
          <LocationMap
            latitude={mapState.latitude}
            longitude={mapState.longitude}
            zoom={mapState.zoom}
            location={mapState.location}
          />
        </div>
      </section>

      <footer className="mt-12 flex flex-col items-start justify-between gap-6 rounded-xl bg-[#c8d8f3]/20 p-6 lg:flex-row lg:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#005f98] shadow-sm">
            <span className="material-symbols-outlined">info</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#3c4c61]">
              Active Monitoring Notice
            </h4>
            <p className="max-w-lg text-xs text-[#46556b]">
              BioBox telemetry is synced every 15 seconds. High latency detected
              in Zone 4 might cause temporary reporting delays.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[#00ff00]" />
          <span className="text-[0.7rem] font-bold tracking-widest uppercase text-[#595c5e]">
            System Optimal
          </span>
        </div>
      </footer>
    </DashboardLayout>
  );
}
