import { useState, useEffect } from "react";
import { useTelemetryStore } from "~/store/telemetry-store";
import { Button } from "~/components/ui/button";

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
    refreshInterval: 30,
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
              refreshInterval: data.settings.refreshInterval || 30,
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
    const { name, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: name === "refreshInterval" ? parseInt(value, 10) || 30 : value,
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
    <div className="rounded-2xl border border-[#abadaf]/15 bg-white p-8">
      <h2 className="text-xl font-bold text-[#005f98] mb-6">General Settings</h2>
      
      <div className="space-y-6 max-w-xl">
        <div>
          <label className="block text-sm font-semibold text-[#2c2f31] mb-2">
            Nama Organisasi
          </label>
          <input
            type="text"
            name="orgName"
            value={settings.orgName}
            onChange={handleChange}
            disabled={!isAdmin || saving}
            className="w-full rounded-lg border border-[#abadaf]/30 bg-white px-4 py-2.5 text-sm text-[#2c2f31] outline-none transition-all placeholder:text-[#abadaf] focus:border-[#005f98] focus:ring-2 focus:ring-[#005f98]/20 disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#2c2f31] mb-2">
            Lokasi Utama
          </label>
          <input
            type="text"
            name="mainLocation"
            value={settings.mainLocation}
            onChange={handleChange}
            disabled={!isAdmin || saving}
            className="w-full rounded-lg border border-[#abadaf]/30 bg-white px-4 py-2.5 text-sm text-[#2c2f31] outline-none transition-all placeholder:text-[#abadaf] focus:border-[#005f98] focus:ring-2 focus:ring-[#005f98]/20 disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#2c2f31] mb-2">
            Zona Waktu
          </label>
          <select
            name="timezone"
            value={settings.timezone}
            onChange={handleChange}
            disabled={!isAdmin || saving}
            className="w-full rounded-lg border border-[#abadaf]/30 bg-white px-4 py-2.5 text-sm text-[#2c2f31] outline-none transition-all focus:border-[#005f98] focus:ring-2 focus:ring-[#005f98]/20 disabled:opacity-50"
          >
            <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
            <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
            <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#2c2f31] mb-2">
            Satuan Suhu
          </label>
          <select
            name="tempUnit"
            value={settings.tempUnit}
            onChange={handleChange}
            disabled={!isAdmin || saving}
            className="w-full rounded-lg border border-[#abadaf]/30 bg-white px-4 py-2.5 text-sm text-[#2c2f31] outline-none transition-all focus:border-[#005f98] focus:ring-2 focus:ring-[#005f98]/20 disabled:opacity-50"
          >
            <option value="Celsius (°C)">Celsius (°C)</option>
            <option value="Fahrenheit (°F)">Fahrenheit (°F)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#2c2f31] mb-2">
            Interval Refresh UI (Detik)
          </label>
          <input
            type="number"
            name="refreshInterval"
            value={settings.refreshInterval}
            onChange={handleChange}
            disabled={!isAdmin || saving}
            min="10"
            className="w-full rounded-lg border border-[#abadaf]/30 bg-white px-4 py-2.5 text-sm text-[#2c2f31] outline-none transition-all placeholder:text-[#abadaf] focus:border-[#005f98] focus:ring-2 focus:ring-[#005f98]/20 disabled:opacity-50"
          />
        </div>

        {isAdmin && (
          <div className="pt-4">
            <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto px-8">
              {saving ? "Menyimpan..." : "Simpan Pengaturan"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
