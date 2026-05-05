import type { ReportDataItem } from "~/lib/server/report-queries";

interface ReportTableProps {
  data: ReportDataItem[];
  loading?: boolean;
}

export function ReportTable({ data, loading }: ReportTableProps) {
  if (loading) {
    return (
      <div className="bg-white border border-[#abadaf]/15 rounded-xl p-10 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#005f98] mb-4"></div>
        <p className="text-sm text-[#595c5e]">Memuat data laporan...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-[#595c5e] bg-white border border-[#abadaf]/15 rounded-xl">
        <div className="mb-4 opacity-20 flex justify-center">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        Tidak ada data telemetry untuk periode yang dipilih.
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#abadaf]/15 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-[#2c2f31]">
          <thead className="bg-[#f5f7f9] text-[#595c5e]">
            <tr>
              <th className="px-4 py-3 font-medium uppercase text-[10px] tracking-wider">Unit</th>
              <th className="px-4 py-3 font-medium uppercase text-[10px] tracking-wider">Lokasi</th>
              <th className="px-4 py-3 font-medium uppercase text-[10px] tracking-wider">Uptime</th>
              <th className="px-4 py-3 font-medium uppercase text-[10px] tracking-wider text-center">Alert</th>
              <th className="px-4 py-3 font-medium uppercase text-[10px] tracking-wider text-right">Avg Suhu</th>
              <th className="px-4 py-3 font-medium uppercase text-[10px] tracking-wider text-right">Avg pH</th>
              <th className="px-4 py-3 font-medium uppercase text-[10px] tracking-wider text-right">Avg Amonia</th>
              <th className="px-4 py-3 font-medium uppercase text-[10px] tracking-wider text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#abadaf]/15">
            {data.map((item) => (
              <tr key={item.sensorId} className="hover:bg-[#f5f7f9]/30 transition-colors">
                <td className="px-4 py-3 font-semibold text-[#005f98]">#{item.sensorId}</td>
                <td className="px-4 py-3 text-[#595c5e]">
                  {getLocation(item.sensorId)}
                </td>
                <td className="px-4 py-3 text-[#595c5e]">98.5%</td>
                <td className="px-4 py-3 text-center">
                   <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold ${item.alertCount > 0 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>
                    {item.alertCount}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-[13px]">{item.avgTemp.toFixed(1)}°C</td>
                <td className="px-4 py-3 text-right font-mono text-[13px]">{item.avgPh.toFixed(2)}</td>
                <td className="px-4 py-3 text-right font-mono text-[13px]">{item.avgGas.toFixed(0)} ppm</td>
                <td className="px-4 py-3 text-right">
                  <StatusBadge status={item.latestStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function getLocation(sensorId: string) {
  if (sensorId === "1042" || sensorId === "2043") return "Warehouse A";
  if (sensorId === "9001") return "Warehouse B";
  return "Unknown";
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  if (normalized === "critical" || normalized === "kritis") {
    return <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">Kritis</span>;
  }
  if (normalized === "warning" || normalized === "peringatan") {
    return <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">Peringatan</span>;
  }
  return <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">Normal</span>;
}
