import { useState, useEffect } from "react";
import { Button } from "~/components/ui/button";

type Threshold = {
  id: string;
  metric: string;
  minWarn: number;
  maxWarn: number;
  minCrit: number;
  maxCrit: number;
};

export function SettingsThresholdsTab({ isAdmin }: { isAdmin: boolean }) {
  const [thresholds, setThresholds] = useState<Threshold[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchThresholds = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/thresholds");
      const data = await res.json();
      if (data.ok) {
        setThresholds(data.thresholds);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThresholds();
  }, []);

  const handleUpdate = async (t: Threshold) => {
    setSavingId(t.id);
    try {
      const res = await fetch("/api/thresholds", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(t),
      });
      const data = await res.json();
      if (!data.ok) {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingId(null);
    }
  };

  const handleChange = (id: string, field: keyof Threshold, value: string) => {
    const num = parseFloat(value);
    setThresholds((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: isNaN(num) ? 0 : num } : t))
    );
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#abadaf]/15 bg-white p-8">
        <p className="text-sm text-[#595c5e]">Memuat pengaturan...</p>
      </div>
    );
  }

  const metricInfo: Record<string, { title: string; desc: string; unit: string; range: [number, number] }> = {
    suhu: { title: "Batas Suhu", desc: "Rentang normal operasi biofermentasi", unit: "°C", range: [0, 50] },
    ph: { title: "Batas pH", desc: "Rentang pH optimal untuk biogas", unit: "pH", range: [0, 14] },
    amonia: { title: "Batas Amonia (NH₃)", desc: "Kadar amonia dalam reaktor", unit: "ppm", range: [0, 100] },
  };

  return (
    <div className="flex flex-col gap-3.5">
      {thresholds.map((t) => {
        const info = metricInfo[t.metric] || { title: t.metric, desc: "", unit: "", range: [0, 100] };
        const total = info.range[1] - info.range[0];
        const getPct = (val: number) => Math.max(0, Math.min(100, ((val - info.range[0]) / total) * 100));
        
        const critMinPct = getPct(t.minCrit);
        const warnMinPct = getPct(t.minWarn);
        const warnMaxPct = getPct(t.maxWarn);
        const critMaxPct = getPct(t.maxCrit);

        return (
          <div key={t.id} className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
            <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
              <h3 className="text-xs-sm font-medium text-[#1A1D23]">{info.title}</h3>
              <p className="text-xs-sm text-[#6B7280] mt-0.5">{info.desc}</p>
            </div>
            
            <div className="flex flex-col">
              {/* Visual Bar Section */}
              <div className="px-[18px] py-4 border-b border-[#E5E9EF]">
                <div className="flex justify-between text-xs text-[#6B7280] mb-1.5">
                  <span>Normal: {t.minWarn}–{t.maxWarn}{info.unit}</span>
                  <span>Peringatan: {t.maxWarn}–{t.maxCrit}{info.unit}</span>
                  <span>Kritis: &gt;{t.maxCrit}{info.unit}</span>
                </div>
                
                <div className="relative h-1.5 w-full bg-[#E5E9EF] rounded-full overflow-visible mt-2">
                   {/* OK range */}
                   <div className="absolute h-full bg-[#10B981] rounded-full" style={{ left: `${warnMinPct}%`, width: `${warnMaxPct - warnMinPct}%` }}></div>
                   {/* WARN range (Upper) */}
                   <div className="absolute h-full bg-[#F59E0B]" style={{ left: `${warnMaxPct}%`, width: `${critMaxPct - warnMaxPct}%` }}></div>
                   {/* CRIT range (Upper) */}
                   <div className="absolute h-full bg-[#EF4444] rounded-r-full" style={{ left: `${critMaxPct}%`, width: `${100 - critMaxPct}%` }}></div>
                </div>
                
                <div className="flex justify-between text-xs text-[#6B7280] mt-1.5 px-0.5">
                  <span>{info.range[0]}</span>
                  <span>{t.minWarn}</span>
                  <span>{t.maxWarn}</span>
                  <span>{t.maxCrit}</span>
                  <span>{info.range[1]}</span>
                </div>
              </div>

              {/* Rows matching mockup inputs */}
              <ThresholdRow label="Batas peringatan (atas)">
                <input
                  type="number"
                  step="0.1"
                  disabled={!isAdmin}
                  value={t.maxWarn}
                  onChange={(e) => handleChange(t.id, "maxWarn", e.target.value)}
                  className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-[120px] outline-none"
                />
              </ThresholdRow>
              <ThresholdRow label="Batas kritis (atas)">
                <input
                  type="number"
                  step="0.1"
                  disabled={!isAdmin}
                  value={t.maxCrit}
                  onChange={(e) => handleChange(t.id, "maxCrit", e.target.value)}
                  className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-[120px] outline-none"
                />
              </ThresholdRow>
              <ThresholdRow label="Batas peringatan (bawah)">
                <input
                  type="number"
                  step="0.1"
                  disabled={!isAdmin}
                  value={t.minWarn}
                  onChange={(e) => handleChange(t.id, "minWarn", e.target.value)}
                  className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-[120px] outline-none"
                />
              </ThresholdRow>
            </div>

            {isAdmin && (
              <div className="px-[18px] py-3 bg-[#F8FAFC] border-t border-[#E5E9EF] flex justify-end">
                <Button 
                  onClick={() => handleUpdate(t)}
                  disabled={savingId === t.id}
                  className="bg-[#2196F3] hover:bg-[#1976D2] text-white text-xs font-medium h-8 px-4 border-none"
                >
                  {savingId === t.id ? "Menyimpan..." : "Simpan Konfigurasi"}
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ThresholdRow({ label, children }: { label: string, children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-[18px] py-3 border-b border-[#E5E9EF] last:border-b-0">
      <div className="text-xs-sm text-[#1A1D23]">{label}</div>
      {children}
    </div>
  );
}
