import { useState, useMemo, useEffect } from "react";
import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData, useRevalidator } from "react-router";
import { requireAuth } from "~/lib/server/auth-guard";
import { getPrisma } from "~/lib/server/prisma";
import { findAllDevices } from "~/lib/server/settings-db";
import { DashboardLayout } from "~/components/dashboard-layout";
import { cn } from "~/lib/utils";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAuth(request);
  const prisma = getPrisma();

  const [alerts, devices] = await Promise.all([
    prisma.alert.findMany({
      orderBy: { createdAt: "desc" },
    }),
    findAllDevices(),
  ]);

  const simSensors = new Set(
    devices.filter((d) => d.isSimulationMachine).map((d) => d.id)
  );

  return { alerts, simSensors: [...simSensors] };
}

type Alert = {
  id: string;
  sensorId: string;
  metric: string;
  value: number;
  threshold: string;
  severity: string;
  resolved: boolean;
  createdAt: string | Date;
};

export default function AlertsPage() {
  const { alerts: initialAlerts, simSensors } = useLoaderData<typeof loader>();
  const [filter, setFilter] = useState<string>("Active");
  const [showSimulation, setShowSimulation] = useState(false);
  const [isResolving, setIsResolving] = useState<string | null>(null);
  const revalidator = useRevalidator();

  useEffect(() => {
    const eventSource = new EventSource("/api/stream");

    eventSource.addEventListener("alert", () => {
      revalidator.revalidate();
    });

    return () => {
      eventSource.close();
    };
  }, [revalidator]);

  const filteredAlerts = useMemo(() => {
    return initialAlerts.filter((alert: Alert) => {
      if (!showSimulation && simSensors.includes(alert.sensorId)) return false;
      if (filter === "All") return true;
      if (filter === "Resolved") return alert.resolved;
      if (filter === "Active") return !alert.resolved;
      if (["CRITICAL", "WARNING", "INFO"].includes(filter)) {
        return alert.severity === filter && !alert.resolved;
      }
      return true;
    });
  }, [initialAlerts, filter, showSimulation, simSensors]);

  const counts = useMemo(() => {
    const base = showSimulation ? initialAlerts : initialAlerts.filter(a => !simSensors.includes(a.sensorId));
    return {
      all: base.length,
      active: base.filter(a => !a.resolved).length,
      crit: base.filter(a => a.severity === 'CRITICAL' && !a.resolved).length,
      warn: base.filter(a => a.severity === 'WARNING' && !a.resolved).length,
      info: base.filter(a => a.severity === 'INFO' && !a.resolved).length,
      resolved: base.filter(a => a.resolved).length
    };
  }, [initialAlerts, showSimulation, simSensors]);

  const handleResolve = async (id: string) => {
    setIsResolving(id);
    try {
      const response = await fetch("/api/alerts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, resolved: true }),
      });
      if (response.ok) {
        revalidator.revalidate();
      }
    } catch (error) {
      console.error("Failed to resolve alert:", error);
    } finally {
      setIsResolving(null);
    }
  };

  const metricConfig: Record<string, { label: string; bg: string; text: string }> = {
    suhu: { label: "Suhu", bg: "bg-[#FEF3C7]", text: "text-[#92400E]" },
    ph: { label: "pH", bg: "bg-[#EDE9FE]", text: "text-[#4C1D95]" },
    amonia: { label: "Amonia", bg: "bg-[#FEF2F2]", text: "text-[#991B1B]" },
    gps: { label: "GPS", bg: "bg-[#E0F2FE]", text: "text-[#0C4A6E]" },
  };

  const getMetricInfo = (metric: string) => {
    const m = metric.toLowerCase();
    for (const [key, val] of Object.entries(metricConfig)) {
      if (m.includes(key)) return val;
    }
    return { label: metric, bg: "bg-gray-100", text: "text-gray-600" };
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1D23] tracking-tight">Alerts</h1>
          <p className="text-sm text-[#6B7280] mt-1">Notifikasi real-time dari semua sensor BioChest aktif — suhu, pH, amonia, dan GPS.</p>
        </div>

        <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
          <div className="px-[18px] py-[14px] border-b border-[#E5E9EF] flex items-center justify-between">
            <div>
              <h3 className="text-xs-sm font-medium text-[#1A1D23]">Filter alerts</h3>
              <p className="text-xs-sm text-[#6B7280] mt-0.5">Saring berdasarkan status atau severity</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-[#6B7280] font-medium">Simulasi</span>
              <button
                onClick={() => setShowSimulation(!showSimulation)}
                className={cn(
                  "w-9 h-5 rounded-full relative cursor-pointer transition-colors shrink-0",
                  showSimulation ? "bg-[#2196F3]" : "bg-[#E5E9EF]"
                )}
              >
                <div className={cn(
                  "w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all",
                  showSimulation ? "left-[18px]" : "left-0.5"
                )} />
              </button>
            </div>
          </div>
          <div className="px-[18px] py-3">
            <div className="flex flex-wrap items-center gap-2">
              <Pill active={filter === "All"} onClick={() => setFilter("All")} label="Semua" count={counts.all} />
              <Pill active={filter === "Active"} onClick={() => setFilter("Active")} label="Aktif" count={counts.active} />
              <Pill active={filter === "CRITICAL"} onClick={() => setFilter("CRITICAL")} label="Kritis" count={counts.crit} className="bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]" activeClass="bg-[#EF4444] text-white border-[#EF4444]" circleClass="bg-[#EF4444] text-white" />
              <Pill active={filter === "WARNING"} onClick={() => setFilter("WARNING")} label="Peringatan" count={counts.warn} className="bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]" activeClass="bg-[#F59E0B] text-white border-[#F59E0B]" circleClass="bg-[#F59E0B] text-white" />
              <Pill active={filter === "INFO"} onClick={() => setFilter("INFO")} label="Info" count={counts.info} className="bg-[#E3F2FD] text-[#0C447C] border-[#B5D4F4]" activeClass="bg-[#2196F3] text-white border-[#2196F3]" circleClass="bg-[#2196F3] text-white" />
              <Pill active={filter === "Resolved"} onClick={() => setFilter("Resolved")} label="Resolved" count={counts.resolved} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs-sm text-[#6B7280]">
            Menampilkan <span className="font-semibold text-[#1A1D23]">{filteredAlerts.length}</span> dari <span className="font-semibold text-[#1A1D23]">{initialAlerts.length}</span> alert
          </p>
        </div>

        <div className="space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E5E9EF] bg-white p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-[#F4F6F9] flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-[#6B7280]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <p className="text-sm text-[#6B7280]">Tidak ada alert ditemukan</p>
              <p className="text-xs text-[#9CA3AF] mt-1">Semua sensor dalam keadaan normal</p>
            </div>
          ) : (
            filteredAlerts.map((alert: Alert) => {
              const metricInfo = getMetricInfo(alert.metric);
              return (
                <div
                  key={alert.id}
                  className={cn(
                    "bg-white rounded-xl p-4 flex items-start gap-3.5 transition-all shadow-sm hover:shadow-md",
                    getSeverityClass(alert)
                  )}
                >
                  <div className={cn(
                    "w-9 h-9 flex items-center justify-center shrink-0",
                    alert.resolved ? 'bg-[#ECFDF5]' :
                    alert.severity === 'CRITICAL' ? 'bg-[#FEF2F2]' : 
                    alert.severity === 'WARNING' ? 'bg-[#FFFBEB]' : 
                    alert.severity === 'INFO' ? 'bg-[#E3F2FD]' : 'bg-[#ECFDF5]'
                  )}>
                    {alert.resolved ? (
                      <svg className="w-4 h-4 text-[#10B981]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    ) : alert.severity === 'CRITICAL' ? (
                      <svg className="w-4 h-4 text-[#EF4444]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    ) : alert.severity === 'WARNING' ? (
                      <svg className="w-4 h-4 text-[#F59E0B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    ) : (
                      <svg className="w-4 h-4 text-[#2196F3]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <span className={cn("px-2 py-0.5 rounded text-xs font-bold", metricInfo.bg, metricInfo.text)}>
                        {metricInfo.label}
                      </span>
                      {simSensors.includes(alert.sensorId) && (
                        <span className="text-[10px] bg-[#FFF3E0] text-[#E65100] px-1.5 py-0.5 rounded font-medium">Simulasi</span>
                      )}
                    </div>
                    <h3 className="text-xs-sm font-semibold text-[#1A1D23] mb-0.5">
                      BioChest #{alert.sensorId}
                      <span className="font-normal text-[#6B7280]"> — </span>
                      {alert.metric}
                      <span className="font-normal text-[#6B7280]">: </span>
                      {alert.value}
                      {alert.severity === 'CRITICAL' && (
                        <span className="ml-1.5 text-[10px] bg-[#FEF2F2] text-[#991B1B] px-1.5 py-0.5 rounded font-bold animate-pulse">CRITICAL</span>
                      )}
                    </h3>
                    <p className="text-xs-sm text-[#6B7280]">
                      Ambang batas: {alert.threshold}
                      <span className="mx-1.5 text-[#E5E9EF]">·</span>
                      {new Date(alert.createdAt).toLocaleString("id-ID", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {!alert.resolved && (
                      <button
                        disabled={isResolving === alert.id}
                        onClick={() => handleResolve(alert.id)}
                        className="bg-[#2196F3] text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg hover:bg-[#1976D2] transition-colors disabled:opacity-50"
                      >
                        {isResolving === alert.id ? "..." : "Selesaikan"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function Pill({ active, onClick, label, count, className, activeClass, circleClass }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs-sm font-medium border transition-all",
        active 
          ? (activeClass || "bg-[#2196F3] text-white border-[#2196F3]") 
          : (className || "bg-white text-[#6B7280] border-[#E5E9EF] hover:border-[#6B7280]")
      )}
    >
      {label}
      <span className={cn(
        "inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-bold",
        active
          ? (circleClass || "bg-white/20 text-white")
          : "bg-[#E5E9EF] text-[#6B7280]"
      )}>
        {count}
      </span>
    </button>
  );
}

function getSeverityClass(alert: Alert) {
  if (alert.resolved) return "border-l-[3px] border-[#10B981] opacity-70";
  switch (alert.severity) {
    case "CRITICAL": return "border-l-[3px] border-[#EF4444]";
    case "WARNING": return "border-l-[3px] border-[#F59E0B]";
    case "INFO": return "border-l-[3px] border-[#2196F3]";
    default: return "border-l-[3px] border-gray-300";
  }
}
