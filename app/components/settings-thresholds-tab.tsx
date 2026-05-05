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
    return <div className="text-sm text-[#595c5e]">Loading...</div>;
  }

  const metricInfo: Record<string, { title: string; desc: string; unit: string; range: [number, number] }> = {
    suhu: { title: "Batas Suhu", desc: "Rentang normal operasi biofermentasi", unit: "°C", range: [0, 50] },
    ph: { title: "Batas pH", desc: "Rentang pH optimal untuk biogas", unit: "pH", range: [0, 14] },
    amonia: { title: "Batas Amonia (NH₃)", desc: "Kadar amonia dalam reaktor", unit: "ppm", range: [0, 100] },
  };

  return (
    <div className="space-y-6">
      {thresholds.map((t) => {
        const info = metricInfo[t.metric] || { title: t.metric, desc: "", unit: "", range: [0, 100] };
        
        // Simple calculation for visual bar percentages based on info.range
        const total = info.range[1] - info.range[0];
        const getPct = (val: number) => Math.max(0, Math.min(100, ((val - info.range[0]) / total) * 100));
        
        const critMinPct = getPct(t.minCrit);
        const warnMinPct = getPct(t.minWarn);
        const warnMaxPct = getPct(t.maxWarn);
        const critMaxPct = getPct(t.maxCrit);

        return (
          <div key={t.id} className="bg-white border border-[#abadaf]/20 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#abadaf]/10 bg-[#f8fafc]">
              <h3 className="text-sm font-semibold text-[#2c2f31] capitalize">{info.title}</h3>
              <p className="text-xs text-[#595c5e] mt-1">{info.desc}</p>
            </div>
            
            <div className="p-4 space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-medium text-[#595c5e]">
                  <span>Normal: {t.minWarn} – {t.maxWarn} {info.unit}</span>
                  <span>Kritis: &lt;{t.minCrit} atau &gt;{t.maxCrit} {info.unit}</span>
                </div>
                
                <div className="relative h-2 w-full bg-[#f1f5f9] rounded-full overflow-hidden">
                   {/* Kritis Bawah */}
                   <div className="absolute h-full bg-red-400" style={{ left: 0, width: `${critMinPct}%` }}></div>
                   {/* Peringatan Bawah */}
                   <div className="absolute h-full bg-amber-400" style={{ left: `${critMinPct}%`, width: `${warnMinPct - critMinPct}%` }}></div>
                   {/* Normal */}
                   <div className="absolute h-full bg-emerald-500" style={{ left: `${warnMinPct}%`, width: `${warnMaxPct - warnMinPct}%` }}></div>
                   {/* Peringatan Atas */}
                   <div className="absolute h-full bg-amber-400" style={{ left: `${warnMaxPct}%`, width: `${critMaxPct - warnMaxPct}%` }}></div>
                   {/* Kritis Atas */}
                   <div className="absolute h-full bg-red-400" style={{ left: `${critMaxPct}%`, width: `${100 - critMaxPct}%` }}></div>
                </div>
                
                <div className="flex justify-between text-[10px] text-[#595c5e] px-0.5">
                  <span>{info.range[0]}</span>
                  <span style={{ marginLeft: `${critMinPct}%`, transform: 'translateX(-50%)' }} className="absolute">{t.minCrit}</span>
                  <span style={{ marginLeft: `${warnMinPct}%`, transform: 'translateX(-50%)' }} className="absolute">{t.minWarn}</span>
                  <span style={{ marginLeft: `${warnMaxPct}%`, transform: 'translateX(-50%)' }} className="absolute">{t.maxWarn}</span>
                  <span style={{ marginLeft: `${critMaxPct}%`, transform: 'translateX(-50%)' }} className="absolute">{t.maxCrit}</span>
                  <span>{info.range[1]}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-[#595c5e] uppercase tracking-wider">Batas Kritis (Bawah)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      disabled={!isAdmin}
                      value={t.minCrit}
                      onChange={(e) => handleChange(t.id, "minCrit", e.target.value)}
                      className="w-full px-3 py-2 border border-[#abadaf]/30 rounded-lg text-sm bg-white focus:ring-2 focus:ring-[#005f98]/20 focus:border-[#005f98] outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-[#595c5e] uppercase tracking-wider">Peringatan (Bawah)</label>
                  <input
                    type="number"
                    step="0.1"
                    disabled={!isAdmin}
                    value={t.minWarn}
                    onChange={(e) => handleChange(t.id, "minWarn", e.target.value)}
                    className="w-full px-3 py-2 border border-[#abadaf]/30 rounded-lg text-sm bg-white focus:ring-2 focus:ring-[#005f98]/20 focus:border-[#005f98] outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-[#595c5e] uppercase tracking-wider">Peringatan (Atas)</label>
                  <input
                    type="number"
                    step="0.1"
                    disabled={!isAdmin}
                    value={t.maxWarn}
                    onChange={(e) => handleChange(t.id, "maxWarn", e.target.value)}
                    className="w-full px-3 py-2 border border-[#abadaf]/30 rounded-lg text-sm bg-white focus:ring-2 focus:ring-[#005f98]/20 focus:border-[#005f98] outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-[#595c5e] uppercase tracking-wider">Batas Kritis (Atas)</label>
                  <input
                    type="number"
                    step="0.1"
                    disabled={!isAdmin}
                    value={t.maxCrit}
                    onChange={(e) => handleChange(t.id, "maxCrit", e.target.value)}
                    className="w-full px-3 py-2 border border-[#abadaf]/30 rounded-lg text-sm bg-white focus:ring-2 focus:ring-[#005f98]/20 focus:border-[#005f98] outline-none transition-all"
                  />
                </div>
              </div>
              
              {isAdmin && (
                <div className="flex justify-end pt-2">
                  <Button 
                    onClick={() => handleUpdate(t)}
                    disabled={savingId === t.id}
                    className="bg-[#005f98] hover:bg-[#004a76] text-white px-6"
                  >
                    {savingId === t.id ? "Menyimpan..." : "Simpan Konfigurasi"}
                  </Button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
