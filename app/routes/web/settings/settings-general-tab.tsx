import { useState, useEffect } from "react";
import { useTelemetryStore } from "~/store/telemetry-store";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface GeneralTabProps {
  isAdmin: boolean;
}

export function SettingsGeneralTab({ isAdmin }: GeneralTabProps) {
  const pushToast = useTelemetryStore((state) => state.pushToast);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    orgName: "",
    mainLocation: "",
    timezone: "Asia/Jakarta",
    tempUnit: "Celsius (°C)",
    ammoniaUnit: "ppm",
    dateFormat: "DD/MM/YYYY",
    refreshInterval: 30,
    simulationActive: false,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) {
            setSettings({
              orgName: data.settings.orgName || "",
              mainLocation: data.settings.mainLocation || "",
              timezone: data.settings.timezone || "Asia/Jakarta",
              tempUnit: data.settings.tempUnit || "Celsius (°C)",
              ammoniaUnit: data.settings.ammoniaUnit || "ppm",
              dateFormat: data.settings.dateFormat || "DD/MM/YYYY",
              refreshInterval: data.settings.refreshInterval || 30,
              simulationActive: data.settings.simulationActive || false,
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch settings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : name === "refreshInterval" ? parseInt(value, 10) || 30 : value,
    }));
  };

  const handleSave = async () => {
    if (!isAdmin) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        pushToast("Pengaturan umum berhasil disimpan");
      } else {
        pushToast("Gagal menyimpan pengaturan");
      }
    } catch (err) {
      console.error(err);
      pushToast("Terjadi kesalahan sistem");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#abadaf]/15 bg-white p-8">
        <p className="text-sm text-[#595c5e]">Memuat pengaturan...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Informasi organisasi</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Data dasar workspace</p>
        </div>
        <div className="flex flex-col">
          <SettingsRow label="Nama organisasi">
            <input
              type="text"
              name="orgName"
              value={settings.orgName}
              onChange={handleChange}
              disabled={!isAdmin || saving}
              className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-[200px] outline-none focus:border-[#2196F3]"
            />
          </SettingsRow>
          <SettingsRow label="Lokasi utama">
            <input
              type="text"
              name="mainLocation"
              value={settings.mainLocation}
              onChange={handleChange}
              disabled={!isAdmin || saving}
              className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-[200px] outline-none focus:border-[#2196F3]"
            />
          </SettingsRow>
          <SettingsRow label="Zona waktu">
            <select
              name="timezone"
              value={settings.timezone}
              onChange={handleChange}
              disabled={!isAdmin || saving}
              className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white cursor-pointer outline-none focus:border-[#2196F3]"
            >
              <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
              <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
              <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
            </select>
          </SettingsRow>
        </div>
      </div>

      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Preferensi tampilan</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Format data dan refresh</p>
        </div>
        <div className="flex flex-col">
          <SettingsRow label="Satuan suhu">
            <select
              name="tempUnit"
              value={settings.tempUnit}
              onChange={handleChange}
              disabled={!isAdmin || saving}
              className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white cursor-pointer"
            >
              <option value="Celsius (°C)">Celsius (°C)</option>
              <option value="Fahrenheit (°F)">Fahrenheit (°F)</option>
            </select>
          </SettingsRow>
          <SettingsRow label="Satuan amonia">
            <select
              name="ammoniaUnit"
              value={settings.ammoniaUnit}
              onChange={handleChange}
              disabled={!isAdmin || saving}
              className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white cursor-pointer"
            >
              <option value="ppm">ppm (mg/L)</option>
              <option value="ppb">ppb</option>
            </select>
          </SettingsRow>
          <SettingsRow label="Format tanggal">
            <select
              name="dateFormat"
              value={settings.dateFormat}
              onChange={handleChange}
              disabled={!isAdmin || saving}
              className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white cursor-pointer"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </SettingsRow>
          <SettingsRow label="Interval refresh data">
            <select
              name="refreshInterval"
              value={settings.refreshInterval}
              onChange={handleChange}
              disabled={!isAdmin || saving}
              className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white cursor-pointer"
            >
              <option value="30">Setiap 30 detik</option>
              <option value="60">Setiap 1 menit</option>
              <option value="300">Setiap 5 menit</option>
            </select>
          </SettingsRow>
        </div>
      </div>

      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Simulasi</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Data simulasi untuk perangkat virtual</p>
        </div>
        <div className="flex flex-col">
          <SettingsRow label="Aktifkan simulasi" sub="Kirim data otomatis untuk perangkat simulasi">
            <Toggle checked={settings.simulationActive} onChange={() => isAdmin && setSettings({...settings, simulationActive: !settings.simulationActive})} />
          </SettingsRow>
        </div>
      </div>

      {isAdmin && (
        <div className="flex justify-end pt-2">
          <Button 
            onClick={handleSave} 
            disabled={saving} 
            className="bg-[#2196F3] hover:bg-[#1976D2] text-white text-xs font-medium h-9 px-6 border-none"
          >
            {saving ? "Menyimpan..." : "Simpan perubahan"}
          </Button>
        </div>
      )}
    </div>
  );
}

function SettingsRow({ label, sub, children }: { label: string, sub?: string, children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-[18px] py-3 border-b border-[#E5E9EF] last:border-b-0">
      <div>
        <div className="text-xs-sm text-[#1A1D23]">{label}</div>
        {sub && <div className="text-xs-sm text-[#6B7280] mt-0.5">{sub}</div>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean, onChange: () => void }) {
  return (
    <div 
      onClick={onChange}
      className={cn(
        "w-9 h-5 rounded-full relative cursor-pointer transition-colors shrink-0",
        checked ? "bg-[#2196F3]" : "bg-[#E5E9EF]"
      )}
    >
      <div className={cn(
        "w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all",
        checked ? "left-[18px]" : "left-0.5"
      )} />
    </div>
  );
}
