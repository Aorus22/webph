import { Thermometer, Droplets, Wind, MapPin, Box } from "lucide-react";
import { useEffect, useState } from "react";
import { type LoaderFunctionArgs } from "react-router";
import { DashboardLayout } from "~/components/dashboard-layout";
import {
  isMockMode,
  getMockSensorIds,
  nextMockPoint,
} from "~/lib/server/mock-telemetry";
import { fetchLatestTelemetryForAllSensors } from "~/lib/server/telemetry-db";
import type { TelemetryPoint } from "~/lib/telemetry";

export async function loader({ request }: import("react-router").LoaderFunctionArgs) {
  const { requireAuth } = await import("~/lib/server/auth-guard");
  await requireAuth(request);

  const items = isMockMode()
    ? getMockSensorIds().map((id) => nextMockPoint(id))
    : await fetchLatestTelemetryForAllSensors();

  return { items };
}

function BoxAddress({ lat, lng, index }: { lat: number; lng: number; index: number }) {
  const [address, setAddress] = useState<string>("Mencari lokasi...");

  useEffect(() => {
    let cancelled = false;
    const fetchAddress = async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
          {
            headers: {
              "User-Agent": "BioChest-Monitoring-App",
            },
          }
        );
        if (response.ok && !cancelled) {
          const data = await response.json();
          // Extract a shorter version of the address if possible
          const addr = data.display_name || "Lokasi tidak ditemukan";
          setAddress(addr);
        }
      } catch {
        if (!cancelled) setAddress("Gagal memuat alamat");
      }
    };

    // Stagger requests to respect Nominatim rate limit (1 req/sec)
    const timer = setTimeout(fetchAddress, index * 1200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [lat, lng, index]);

  return (
    <p className="line-clamp-2 text-xs font-medium text-[#1a1c1e] min-h-[32px]">
      {address}
    </p>
  );
}

export default function BoxesPage({ loaderData }: { loaderData: { items: TelemetryPoint[] } }) {
  const { items } = loaderData;

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <section className="rounded-2xl border border-[#abadaf]/15 bg-white p-5 sm:p-8">
          <h1 className="text-3xl font-extrabold text-[#005f98] sm:text-5xl">
            Existing Boxes
          </h1>
          <p className="mt-4 max-w-3xl text-base font-medium text-[#595c5e] sm:text-lg">
            Daftar unit BioChest aktif. Berikut adalah status terbaru dari setiap perangkat per lokasi.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <div
              key={item.sensorId}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#abadaf]/15 bg-white shadow-sm transition-all hover:shadow-md"
            >
              <div className="flex items-center justify-between border-b border-[#abadaf]/10 bg-[#005f98]/5 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#005f98] text-white">
                    <Box size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#005f98]">ID: {item.sensorId}</h3>
                    <p className="text-xs font-medium tracking-wider text-[#595c5e] uppercase">
                      BioChest Unit
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${
                    item.status === "Stable"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <div className="p-5">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <MapPin size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#595c5e]">
                          Lokasi
                        </p>
                        <a
                          href={`https://www.google.com/maps?q=${item.lat},${item.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-[#005f98] hover:underline"
                        >
                          Buka Peta
                        </a>
                      </div>
                      <BoxAddress lat={item.lat} lng={item.lng} index={idx} />
                      <p className="text-2xs text-[#595c5e] mt-0.5">
                        {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-orange-600">
                        <Thermometer size={14} />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Suhu
                        </span>
                      </div>
                      <p className="text-lg font-extrabold text-[#1a1c1e]">
                        {item.temp.toFixed(1)}°C
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-blue-600">
                        <Droplets size={14} />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          pH
                        </span>
                      </div>
                      <p className="text-lg font-extrabold text-[#1a1c1e]">
                        {item.ph.toFixed(1)}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-purple-600">
                        <Wind size={14} />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          NH3
                        </span>
                      </div>
                      <p className="text-lg font-extrabold text-[#1a1c1e]">
                        {item.gas.toFixed(1)} <span className="text-xs font-medium text-[#595c5e]">ppm</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#abadaf]/10 pt-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#595c5e]">
                      Freshness
                    </p>
                    <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          item.freshness > 70
                            ? "bg-emerald-500"
                            : item.freshness > 40
                            ? "bg-amber-500"
                            : "bg-rose-500"
                        }`}
                        style={{ width: `${item.freshness}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#595c5e]">
                      Last Updated
                    </p>
                    <p className="text-xs font-medium text-[#1a1c1e]">
                      {new Date(item.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
