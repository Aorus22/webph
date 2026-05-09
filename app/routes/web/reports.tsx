import { useSearchParams, useLoaderData, useNavigation } from "react-router";
import { format, subDays, startOfDay, parseISO, isValid } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { DashboardLayout } from "~/components/dashboard-layout";
import { ReportTable } from "~/components/report-table";
import { Button } from "~/components/ui/button";
import { exportToPdf } from "~/lib/pdf-export";
import { LocationMap } from "~/components/location-map";
import { getReportData } from "~/lib/server/report-queries";
import { findAllDevices } from "~/lib/server/settings-db";
import { getPrisma } from "~/lib/server/prisma";
import type { ReportDataItem } from "~/lib/server/report-queries";

type DeviceInfo = {
  id: string;
  name: string;
  location: string;
  refLat: number;
  refLng: number;
};

export async function loader({ request }: import("react-router").LoaderFunctionArgs) {
  const { requireAuth } = await import("~/lib/server/auth-guard");
  await requireAuth(request);

  const url = new URL(request.url);
  let startStr = url.searchParams.get("start");
  let endStr = url.searchParams.get("end");

  const now = new Date();
  const defaultStart = subDays(now, 7);
  
  const startDate = startStr ? parseISO(startStr) : defaultStart;
  const endDate = endStr ? parseISO(endStr) : now;

  const validStart = isValid(startDate) ? startDate : defaultStart;
  const validEnd = isValid(endDate) ? endDate : now;

  let reportData: ReportDataItem[] = [];
  try {
    reportData = await getReportData(validStart, validEnd);
  } catch (error) {
    console.error("Failed to fetch report data:", error);
  }
  
  const devices: DeviceInfo[] = (await findAllDevices()).map((d) => ({
    id: d.id,
    name: d.name,
    location: d.location,
    refLat: d.refLat,
    refLng: d.refLng,
  }));

  const prisma = getPrisma();
  const alerts = await prisma.alert.findMany({
    where: { createdAt: { gte: validStart, lte: validEnd } },
    select: { metric: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const chartMap: Record<string, { suhu: number; ph: number; amonia: number }> = {};

  for (const a of alerts) {
    const key = new Date(a.createdAt).toISOString().slice(0, 10);
    if (!chartMap[key]) {
      chartMap[key] = { suhu: 0, ph: 0, amonia: 0 };
    }
    if (a.metric === "suhu") chartMap[key].suhu++;
    else if (a.metric === "ph") chartMap[key].ph++;
    else if (a.metric === "amonia" || a.metric === "gas") chartMap[key].amonia++;
  }

  const chart = Object.entries(chartMap).map(([date, counts]) => ({
    label: format(new Date(date + "T00:00:00Z"), "dd MMM"),
    Suhu: counts.suhu,
    pH: counts.ph,
    Amonia: counts.amonia,
  }));

  return { 
    reportData,
    devices,
    chart,
    start: validStart.toISOString(),
    end: validEnd.toISOString()
  };
}

export default function ReportsPage() {
  const { reportData, devices, chart, start, end } = useLoaderData<typeof loader>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  const setRange = (days: number) => {
    const end = new Date();
    const start = days === 0 ? startOfDay(end) : subDays(end, days);
    setSearchParams({
      start: start.toISOString(),
      end: end.toISOString()
    });
  };

  const totalAlerts = reportData.reduce((acc, item) => acc + item.alertCount, 0);
  const avgTemp = reportData.length > 0 ? reportData.reduce((acc, item) => acc + item.avgTemp, 0) / reportData.length : 0;
  const avgPh = reportData.length > 0 ? reportData.reduce((acc, item) => acc + item.avgPh, 0) / reportData.length : 0;
  const avgAmonia = reportData.length > 0 ? reportData.reduce((acc, item) => acc + item.avgGas, 0) / reportData.length : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1A1D23] tracking-tight">Reports</h1>
            <p className="text-sm text-[#6B7280] mt-1">Ringkasan data sensor suhu, pH, dan amonia dari seluruh unit BioChest.</p>
          </div>
          <div className="flex items-center gap-2">
             <Button 
                variant="outline" 
                className="h-9 px-4 text-sm font-medium bg-[#2196F3] text-white border-none hover:bg-[#1976D2]"
                onClick={() => exportToPdf(reportData, start, end)}
              >
                Download PDF
              </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-[#E5E9EF]">
          <div className="flex bg-[#F5F7F9] p-1 rounded-lg border border-[#E5E9EF]">
            <button 
              onClick={() => setRange(0)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${isRangeActive(start, 0) ? 'bg-white text-[#2196F3] shadow-sm' : 'text-[#6B7280] hover:text-[#1A1D23]'}`}
            >
              Hari Ini
            </button>
            <button 
              onClick={() => setRange(7)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${isRangeActive(start, 7) ? 'bg-white text-[#2196F3] shadow-sm' : 'text-[#6B7280] hover:text-[#1A1D23]'}`}
            >
              7 Hari
            </button>
            <button 
              onClick={() => setRange(30)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${isRangeActive(start, 30) ? 'bg-white text-[#2196F3] shadow-sm' : 'text-[#6B7280] hover:text-[#1A1D23]'}`}
            >
              30 Hari
            </button>
          </div>
          
          <div className="flex items-center gap-2 bg-[#F5F7F9] p-1 rounded-lg border border-[#E5E9EF]">
            <div className="flex items-center gap-2 px-2">
              <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Dari</span>
              <input 
                type="date" 
                value={format(new Date(start), "yyyy-MM-dd")}
                onChange={(e) => setSearchParams({ start: new Date(e.target.value).toISOString(), end })}
                className="bg-transparent text-sm font-medium text-[#1A1D23] focus:outline-none"
              />
            </div>
            <div className="h-4 w-px bg-[#E5E9EF]"></div>
            <div className="flex items-center gap-2 px-2">
              <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Ke</span>
              <input 
                type="date" 
                value={format(new Date(end), "yyyy-MM-dd")}
                onChange={(e) => setSearchParams({ start, end: new Date(e.target.value).toISOString() })}
                className="bg-transparent text-sm font-medium text-[#1A1D23] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <RKPI label="Total Alerts" value={totalAlerts.toString()} sub="Periode terpilih" />
          <RKPI label="Rata-rata Suhu" value={`${avgTemp.toFixed(1)}°C`} sub={`Dari ${reportData.length} unit`} />
          <RKPI label="Rata-rata pH" value={avgPh.toFixed(2)} sub={`Dari ${reportData.length} unit`} />
          <RKPI label="Rata-rata Amonia" value={`${avgAmonia.toFixed(0)} ppm`} sub={`Dari ${reportData.length} unit`} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E5E9EF] rounded-xl p-4">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-medium text-[#1A1D23]">Frekuensi alert per sensor per hari</h3>
                <p className="text-sm text-[#6B7280]">Periode terpilih</p>
              </div>
            </div>
            <div className="flex gap-4 mb-3">
              <LegendItem color="bg-[#F59E0B]" label="Suhu" />
              <LegendItem color="bg-[#8B5CF6]" label="pH" />
              <LegendItem color="bg-[#EF4444]" label="Amonia" />
            </div>
            <div className="h-[200px]">
              {chart.some((d: any) => d.Suhu || d.pH || d.Amonia) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke="#E5E9EF" strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="Suhu" fill="#F59E0B" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="pH" fill="#8B5CF6" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="Amonia" fill="#EF4444" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#6B7280]">
                  Belum ada alert di periode ini
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#E5E9EF] rounded-xl p-4">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-medium text-[#1A1D23]">Lokasi GPS semua unit</h3>
                <p className="text-sm text-[#6B7280]">Posisi terakhir diperbarui</p>
              </div>
            </div>
            <div className="h-[200px] rounded-lg overflow-hidden border border-[#E5E9EF]">
              {devices.length > 0 ? (
                <LocationMap
                  latitude={devices[0].refLat}
                  longitude={devices[0].refLng}
                  zoom={13}
                  location={devices[0].location}
                />
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#6B7280]">Tidak ada device</div>
              )}
            </div>
            <div className="flex flex-wrap gap-3 mt-3">
              {devices.map((d) => (
                <MapDot key={d.id} color="bg-[#2196F3]" label={`#${d.id} · ${d.location}`} />
              ))}
              {devices.length === 0 && (
                <span className="text-xs text-[#6B7280]">Belum ada perangkat</span>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E5E9EF] rounded-xl p-4">
           <div className="mb-4">
            <h3 className="text-sm font-medium text-[#1A1D23]">Ringkasan performa unit</h3>
            <p className="text-sm text-[#6B7280]">Detail data sensor per unit</p>
          </div>
          <ReportTable data={reportData} loading={isLoading} />
        </div>
      </div>
    </DashboardLayout>
  );
}

function RKPI({ label, value, sub }: { label: string, value: string, sub: string }) {
  return (
    <div className="bg-white p-4 rounded-xl border border-[#E5E9EF]">
      <div className="text-xs uppercase font-bold text-[#6B7280] tracking-wider mb-1.5">{label}</div>
      <div className="text-2xl font-semibold text-[#1A1D23] leading-none">{value}</div>
      <div className="text-xs-sm text-[#6B7280] mt-1.5">{sub}</div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string, label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2 h-2 rounded-full ${color}`}></div>
      <span className="text-xs-sm text-[#6B7280]">{label}</span>
    </div>
  );
}

function MapDot({ color, label }: { color: string, label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2.5 h-2.5 rounded-full ${color}`}></div>
      <span className="text-xs-sm text-[#6B7280]">{label}</span>
    </div>
  );
}

function isRangeActive(startStr: string, days: number) {
  const start = new Date(startStr);
  const now = new Date();
  const expectedStart = days === 0 ? startOfDay(now) : subDays(now, days);
  return Math.abs(start.getTime() - expectedStart.getTime()) < 3600000;
}
