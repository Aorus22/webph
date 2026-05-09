import { Thermometer, Droplets, Wind, MapPin, Box } from "lucide-react";
import { useEffect, useState } from "react";
import { type LoaderFunctionArgs } from "react-router";
import { DashboardLayout } from "~/components/dashboard-layout";
import { findAllDevices } from "~/lib/server/settings-db";
import { fetchLatestTelemetryForAllSensors } from "~/lib/server/telemetry-db";
import type { TelemetryPoint } from "~/lib/telemetry";

type BoxItem = {
  sensorId: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  telemetry: TelemetryPoint | null;
};

export async function loader({ request }: import("react-router").LoaderFunctionArgs) {
  const { requireAuth } = await import("~/lib/server/auth-guard");
  await requireAuth(request);

  const [devices, latest] = await Promise.all([
    findAllDevices(),
    fetchLatestTelemetryForAllSensors(),
  ]);

  const telemetryMap = new Map(latest.map((t) => [t.sensorId, t]));

  const items: BoxItem[] = devices.map((d) => ({
    sensorId: d.id,
    name: d.name,
    location: d.location,
    lat: d.refLat,
    lng: d.refLng,
    telemetry: telemetryMap.get(d.id) ?? null,
  }));

  return { items };
}

function BoxAddress({ lat, lng, index }: { lat: number; lng: number; index: number }) {
  const [address, setAddress] = useState<string>("");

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
          setAddress(data.display_name || "");
        }
      } catch {
        if (!cancelled) setAddress("");
      }
    };

    const timer = setTimeout(fetchAddress, index * 1200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [lat, lng, index]);

  if (!address) return null;

  return (
    <p className="text-xs text-[#595c5e] leading-relaxed line-clamp-2">{address}</p>
  );
}

export default function BoxesPage({ loaderData }: { loaderData: { items: BoxItem[] } }) {
  const { items } = loaderData;

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <section className="rounded-2xl border border-[#abadaf]/15 bg-white p-4 sm:p-5">
          <h1 className="text-2xl font-bold text-[#1A1D23] tracking-tight">
            Existing Boxes
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Daftar unit BioChest aktif. Berikut adalah status terbaru dari setiap perangkat per lokasi.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <div
              key={item.sensorId}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#abadaf]/15 bg-white shadow-sm transition-all hover:shadow-md"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#abadaf]/10">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#005f98] text-white shrink-0">
                    <Box size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#005f98]">ID: {item.sensorId}</h3>
                    <p className="text-[10px] font-medium tracking-wider text-[#595c5e] uppercase">
                      {item.name}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                    !item.telemetry
                      ? "bg-gray-100 text-gray-500"
                      : item.telemetry.status === "Stable"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {item.telemetry?.status || "No Data"}
                </span>
              </div>

              <div className="p-4 space-y-4">
                <div className="flex items-start gap-2.5">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-[#6B7280]" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-xs font-semibold text-[#1a1c1e]">{item.location}</span>
                      <a
                        href={`https://www.google.com/maps?q=${item.lat},${item.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-bold text-[#005f98] hover:underline shrink-0"
                      >
                        Buka Peta
                      </a>
                    </div>
                    <BoxAddress lat={item.lat} lng={item.lng} index={idx} />
                    <p className="text-[10px] text-[#9E9E9E] mt-0.5">
                      {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1 border-t border-[#abadaf]/10">
                  <div>
                    <div className="flex items-center gap-1 text-orange-600 mb-0.5">
                      <Thermometer size={12} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Suhu</span>
                    </div>
                    <p className="text-base font-extrabold text-[#1a1c1e]">
                      {item.telemetry ? item.telemetry.temp.toFixed(1) + "\u00b0C" : "-"}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-blue-600 mb-0.5">
                      <Droplets size={12} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">pH</span>
                    </div>
                    <p className="text-base font-extrabold text-[#1a1c1e]">
                      {item.telemetry ? item.telemetry.ph.toFixed(1) : "-"}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-purple-600 mb-0.5">
                      <Wind size={12} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">NH3</span>
                    </div>
                    <p className="text-base font-extrabold text-[#1a1c1e]">
                      {item.telemetry ? item.telemetry.gas.toFixed(1) + " ppm" : "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-[#abadaf]/10">
                  <div className="flex-1 mr-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#595c5e] mb-1">Freshness</p>
                    <div className="h-1.5 w-full rounded-full bg-slate-100">
                      {item.telemetry ? (
                        <div
                          className={`h-full rounded-full ${
                            item.telemetry.freshness > 70
                              ? "bg-emerald-500"
                              : item.telemetry.freshness > 40
                              ? "bg-amber-500"
                              : "bg-rose-500"
                          }`}
                          style={{ width: item.telemetry.freshness + "%" }}
                        />
                      ) : (
                        <div className="h-full rounded-full bg-gray-200" style={{ width: "0%" }} />
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#595c5e] mb-0.5">Updated</p>
                    <p className="text-[10px] font-medium text-[#1a1c1e]">
                      {item.telemetry
                        ? new Date(item.telemetry.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
                        : "-"}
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
