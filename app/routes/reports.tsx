import { useSearchParams, useLoaderData, useNavigation } from "react-router";
import { format, subDays, startOfDay, parseISO, isValid } from "date-fns";
import { DashboardLayout } from "~/components/dashboard-layout";
import { ReportTable } from "~/components/report-table";
import { Button } from "~/components/ui/button";
import { exportToPdf } from "~/lib/pdf-export";
import { LocationMap } from "~/components/location-map";
import { getReportData } from "~/lib/server/report-queries";
import type { ReportDataItem } from "~/lib/server/report-queries";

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
  
  return { 
    reportData,
    start: validStart.toISOString(),
    end: validEnd.toISOString()
  };
}

export default function ReportsPage() {
  const { reportData, start, end } = useLoaderData<typeof loader>();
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

  // KPIs
  const totalAlerts = reportData.reduce((acc, item) => acc + item.alertCount, 0);
  const avgTemp = reportData.length > 0 ? reportData.reduce((acc, item) => acc + item.avgTemp, 0) / reportData.length : 0;
  const avgPh = reportData.length > 0 ? reportData.reduce((acc, item) => acc + item.avgPh, 0) / reportData.length : 0;
  const avgAmonia = reportData.length > 0 ? reportData.reduce((acc, item) => acc + item.avgGas, 0) / reportData.length : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1A1D23] tracking-tight">Reports</h1>
            <p className="text-sm text-[#6B7280] mt-1">Ringkasan data sensor suhu, pH, dan amonia dari seluruh unit BioChest.</p>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-1.5 px-3 py-1 bg-[#ECFDF5] text-[#059669] rounded-full text-sm font-medium">
               <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
               Live
             </div>
             <Button 
                variant="outline" 
                className="h-9 px-4 text-sm font-medium bg-[#2196F3] text-white border-none hover:bg-[#1976D2]"
                onClick={() => exportToPdf(reportData, start, end)}
              >
                Download PDF
              </Button>
          </div>
        </div>

        {/* Filters */}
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

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <RKPI label="Total Alerts" value={totalAlerts.toString()} sub="+3 vs minggu lalu" />
          <RKPI label="Rata-rata Suhu" value={`${avgTemp.toFixed(1)}°C`} sub="Rentang normal" />
          <RKPI label="Rata-rata pH" value={avgPh.toFixed(2)} sub="Stabil" />
          <RKPI label="Rata-rata Amonia" value={`${avgAmonia.toFixed(0)} ppm`} sub="Perlu dipantau" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Bar chart mock as per html */}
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
            <div className="flex items-end gap-1.5 h-[120px] pb-5">
              {[30, 50, 80, 40, 20, 45, 70].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full">
                  <div className="w-full flex items-end h-full gap-0.5">
                    <div className="flex-1 bg-[#F59E0B] rounded-t-sm" style={{ height: `${h}%`, opacity: 0.85 }}></div>
                    <div className="flex-1 bg-[#8B5CF6] rounded-t-sm" style={{ height: `${h*0.7}%`, opacity: 0.85 }}></div>
                    <div className="flex-1 bg-[#EF4444] rounded-t-sm" style={{ height: `${h*0.9}%`, opacity: 0.85 }}></div>
                  </div>
                  <span className="text-xs text-[#6B7280]">{['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][i]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* GPS Map Card */}
          <div className="bg-white border border-[#E5E9EF] rounded-xl p-4">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-medium text-[#1A1D23]">Lokasi GPS semua unit</h3>
                <p className="text-sm text-[#6B7280]">Posisi terakhir diperbarui</p>
              </div>
            </div>
            <div className="h-[140px] rounded-lg overflow-hidden border border-[#E5E9EF]">
              <LocationMap latitude={-7.5561} longitude={110.8317} zoom={13} location="Warehouse A" />
            </div>
            <div className="flex flex-wrap gap-3 mt-3">
               <MapDot color="bg-[#2196F3]" label="#1042 · Warehouse A" />
               <MapDot color="bg-[#10B981]" label="#1037 · Warehouse A" />
               <MapDot color="bg-[#F59E0B]" label="#1021 · Warehouse B" />
               <MapDot color="bg-[#8B5CF6]" label="#1009 · Warehouse B" />
            </div>
          </div>
        </div>

        {/* Table */}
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
  
  // Rough check (within 1 hour)
  return Math.abs(start.getTime() - expectedStart.getTime()) < 3600000;
}
