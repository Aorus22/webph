import { useState, useEffect } from "react";
import { useTelemetryStore } from "~/store/telemetry-store";
import { Button } from "~/components/ui/button";

interface GPSTabProps {
  isAdmin: boolean;
}

interface Device {
  id: string;
  name: string;
  refLat: number;
  refLng: number;
}

export function SettingsGPSTab({ isAdmin }: GPSTabProps) {
  const pushToast = useTelemetryStore((state) => state.pushToast);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [geofenceActive, setGeofenceActive] = useState(false);
  const [geofenceRadius, setGeofenceRadius] = useState(500); // meters
  const [devices, setDevices] = useState<Device[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsRes, devicesRes] = await Promise.all([
          fetch("/api/settings"),
          fetch("/api/devices")
        ]);

        if (settingsRes.ok) {
          const sData = await settingsRes.json();
          if (sData.settings) {
            setGeofenceActive(sData.settings.geofenceActive ?? false);
            setGeofenceRadius(sData.settings.geofenceRadius ?? 500);
          }
        }

        if (devicesRes.ok) {
          const dData = await devicesRes.json();
          if (dData.devices) {
            setDevices(dData.devices);
          }
        }
      } catch (err) {
        console.error("Failed to fetch GPS data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSaveSettings = async () => {
    if (!isAdmin) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ geofenceActive, geofenceRadius }),
      });
      if (res.ok) {
        pushToast("Pengaturan Geofence berhasil disimpan");
      } else {
        pushToast("Gagal menyimpan pengaturan Geofence");
      }
    } catch (err) {
      console.error(err);
      pushToast("Terjadi kesalahan sistem");
    } finally {
      setSaving(false);
    }
  };

  const handleDeviceChange = (index: number, field: keyof Device, value: any) => {
    const newDevices = [...devices];
    newDevices[index] = { ...newDevices[index], [field]: value };
    setDevices(newDevices);
  };

  const handleSaveDevice = async (device: Device) => {
    if (!isAdmin) return;
    try {
      const res = await fetch("/api/devices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: device.id,
          refLat: device.refLat,
          refLng: device.refLng
        }),
      });
      if (res.ok) {
        pushToast(`Koordinat untuk ${device.name} disimpan`);
      } else {
        pushToast(`Gagal menyimpan koordinat ${device.name}`);
      }
    } catch (err) {
      console.error(err);
      pushToast("Terjadi kesalahan sistem");
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#abadaf]/15 bg-white p-8">
        <p className="text-sm text-[#595c5e]">Memuat pengaturan GPS...</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#abadaf]/15 bg-white p-8">
      <h2 className="text-xl font-bold text-[#005f98] mb-6">GPS & Geofence Settings</h2>
      
      <div className="space-y-6 max-w-xl mb-10 border-b border-[#abadaf]/20 pb-10">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="geofenceActive"
            checked={geofenceActive}
            onChange={(e) => setGeofenceActive(e.target.checked)}
            disabled={!isAdmin || saving}
            className="h-5 w-5 rounded border-[#abadaf]/30 text-[#005f98] focus:ring-[#005f98]/20"
          />
          <label htmlFor="geofenceActive" className="text-sm font-semibold text-[#2c2f31]">
            Aktifkan Geofence Alert
          </label>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#2c2f31] mb-2">
            Radius Geofence (Meter)
          </label>
          <input
            type="number"
            value={geofenceRadius}
            onChange={(e) => setGeofenceRadius(parseFloat(e.target.value) || 0)}
            disabled={!isAdmin || saving}
            min="0"
            className="w-full rounded-lg border border-[#abadaf]/30 bg-white px-4 py-2.5 text-sm text-[#2c2f31] outline-none transition-all placeholder:text-[#abadaf] focus:border-[#005f98] focus:ring-2 focus:ring-[#005f98]/20 disabled:opacity-50"
          />
        </div>

        {isAdmin && (
          <div className="pt-2">
            <Button onClick={handleSaveSettings} disabled={saving} className="w-full sm:w-auto px-8">
              {saving ? "Menyimpan..." : "Simpan Geofence"}
            </Button>
          </div>
        )}
      </div>

      <h3 className="text-lg font-bold text-[#005f98] mb-4">Koordinat Referensi Perangkat</h3>
      <div className="space-y-6 max-w-2xl">
        {devices.map((device, index) => (
          <div key={device.id} className="p-4 rounded-xl border border-[#abadaf]/20 bg-[#f9f9f9]">
            <div className="font-semibold text-[#2c2f31] mb-3">
              {device.name} <span className="text-sm font-normal text-[#595c5e]">({device.id})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-[#595c5e] mb-1">Latitude</label>
                <input
                  type="number"
                  step="0.000001"
                  value={device.refLat}
                  onChange={(e) => handleDeviceChange(index, "refLat", parseFloat(e.target.value) || 0)}
                  disabled={!isAdmin}
                  className="w-full rounded-lg border border-[#abadaf]/30 bg-white px-3 py-2 text-sm text-[#2c2f31] outline-none transition-all focus:border-[#005f98] focus:ring-2 focus:ring-[#005f98]/20 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#595c5e] mb-1">Longitude</label>
                <input
                  type="number"
                  step="0.000001"
                  value={device.refLng}
                  onChange={(e) => handleDeviceChange(index, "refLng", parseFloat(e.target.value) || 0)}
                  disabled={!isAdmin}
                  className="w-full rounded-lg border border-[#abadaf]/30 bg-white px-3 py-2 text-sm text-[#2c2f31] outline-none transition-all focus:border-[#005f98] focus:ring-2 focus:ring-[#005f98]/20 disabled:opacity-50"
                />
              </div>
            </div>
            {isAdmin && (
              <Button onClick={() => handleSaveDevice(device)} variant="outline" className="text-xs py-1.5 h-auto">
                Simpan Koordinat {device.id}
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
