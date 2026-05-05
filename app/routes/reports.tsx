import { useSearchParams, useLoaderData, useNavigation } from "react-router";
import { format, subDays, startOfDay } from "date-fns";
import { DashboardLayout } from "~/components/dashboard-layout";
import { ReportTable } from "~/components/report-table";
import { Button } from "~/components/ui/button";
import type { ReportDataItem } from "~/lib/server/report-queries";

export async function loader({ request }: import("react-router").LoaderFunctionArgs) {
  const { requireAuth } = await import("~/lib/server/auth-guard");
  await requireAuth(request);

  const url = new URL(request.url);
  let start = url.searchParams.get("start");
  let end = url.searchParams.get("end");

  // Default to last 7 days if not provided
  if (!start || !end) {
    const defaultEnd = new Date();
    const defaultStart = subDays(defaultEnd, 7);
    start = defaultStart.toISOString();
    end = defaultEnd.toISOString();
  }

  // Fetch report data from API
  const apiRes = await fetch(`${new URL(request.url).origin}/api.reports?start=${start}&end=${end}`, {
    headers: {
      cookie: request.headers.get("cookie") || "",
    }
  });
  
  const result = await apiRes.json();
  
  return { 
    reportData: (result.ok ? result.data : []) as ReportDataItem[],
    start,
    end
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
      <div className="space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#2c2f31] tracking-tight">Reports</h1>
            <p className="text-[#595c5e] mt-1">Ringkasan data sensor suhu, pH, dan amonia dari seluruh unit BioChest.</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-100">
               <span className="relative flex h-2 w-2">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
               </span>
               Live System
             </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-2xl border border-[#abadaf]/15 shadow-sm">
          <div className="flex bg-[#f5f7f9] p-1 rounded-xl border border-[#abadaf]/10">
            <button 
              onClick={() => setRange(0)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${isRangeActive(start, 0) ? 'bg-white text-[#005f98] shadow-sm' : 'text-[#595c5e] hover:text-[#2c2f31]'}`}
            >
              Hari Ini
            </button>
            <button 
              onClick={() => setRange(7)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${isRangeActive(start, 7) ? 'bg-white text-[#005f98] shadow-sm' : 'text-[#595c5e] hover:text-[#2c2f31]'}`}
            >
              7 Hari
            </button>
            <button 
              onClick={() => setRange(30)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${isRangeActive(start, 30) ? 'bg-white text-[#005f98] shadow-sm' : 'text-[#595c5e] hover:text-[#2c2f31]'}`}
            >
              30 Hari
            </button>
          </div>
          
          <div className="h-8 w-px bg-[#abadaf]/20 mx-1 hidden lg:block"></div>
          
          <div className="text-xs font-bold text-[#595c5e] bg-[#f5f7f9] px-4 py-2 rounded-xl border border-[#abadaf]/10">
            {format(new Date(start), "d MMM yyyy")} — {format(new Date(end), "d MMM yyyy")}
          </div>

          <div className="flex-1"></div>

          <Button variant="outline" className="h-10 px-4 text-xs font-bold border-[#abadaf]/30 hover:bg-[#f5f7f9] text-[#2c2f31]">
            <svg className="w-4 h-4 mr-2 text-[#005f98]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download PDF
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard label="Total Alerts" value={totalAlerts.toString()} sub="Berdasarkan periode" color="text-red-600" />
          <KPICard label="Rata-rata Suhu" value={`${avgTemp.toFixed(1)}°C`} sub="Rentang normal" color="text-[#005f98]" />
          <KPICard label="Rata-rata pH" value={avgPh.toFixed(2)} sub="Stabil" color="text-purple-600" />
          <KPICard label="Rata-rata Amonia" value={`${avgAmonia.toFixed(0)} ppm`} sub="Perlu dipantau" color="text-amber-600" />
        </div>

        {/* Table */}
        <div className="space-y-4">
           <div className="flex items-center justify-between px-1">
            <h3 className="text-[11px] font-black text-[#595c5e] uppercase tracking-[0.2em]">Ringkasan Performa Unit</h3>
            <div className="text-[10px] font-bold text-[#005f98] bg-[#005f98]/5 px-2 py-1 rounded-md">Total {reportData.length} BioChest aktif</div>
          </div>
          <ReportTable data={reportData} loading={isLoading} />
        </div>
      </div>
    </DashboardLayout>
  );
}

function KPICard({ label, value, sub, color }: { label: string, value: string, sub: string, color: string }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-[#abadaf]/15 shadow-sm hover:shadow-md transition-shadow">
      <div className="text-[10px] uppercase font-black text-[#abadaf] tracking-widest mb-2">{label}</div>
      <div className={`text-3xl font-mono font-bold ${color}`}>{value}</div>
      <div className="text-[11px] font-medium text-[#595c5e] mt-2 opacity-80">{sub}</div>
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
