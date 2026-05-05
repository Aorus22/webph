import { useState, useEffect } from "react";
import { useTelemetryStore } from "~/store/telemetry-store";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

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
      <div className="bg-white border border-[#E5E9EF] rounded-xl p-8 shadow-sm">
        <p className="text-sm text-[#6B7280]">Memuat pengaturan GPS...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Zona aman GPS</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Alert dikirim jika unit keluar dari geofence</p>
        </div>
        <div className="flex flex-col">
          <SettingsRow label="Aktifkan geofencing" sub="Pantau posisi semua unit">
            <div 
              onClick={() => isAdmin && setGeofenceActive(!geofenceActive)}
              className={cn(
                "w-9 h-5 rounded-full relative cursor-pointer transition-colors shrink-0",
                geofenceActive ? "bg-[#2196F3]" : "bg-[#E5E9EF]"
              )}
            >
              <div className={cn(
                "w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all",
                geofenceActive ? "left-[18px]" : "left-0.5"
              )} />
            </div>
          </SettingsRow>
          <SettingsRow label="Radius zona aman" sub="Dari titik asal masing-masing unit">
            <div className="flex items-center gap-2">
              <input
                type="number"
                disabled={!isAdmin || saving}
                value={geofenceRadius}
                onChange={(e) => setGeofenceRadius(parseInt(e.target.value, 10) || 100)}
                className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-[100px] outline-none"
              />
              <span className="text-xs text-[#6B7280]">meter</span>
            </div>
          </SettingsRow>
          <SettingsRow label="Interval pembaruan GPS">
            <select
              className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white cursor-pointer outline-none"
              disabled={!isAdmin}
            >
              <option>Setiap 1 menit</option>
              <option>Setiap 5 menit</option>
              <option>Setiap 15 menit</option>
            </select>
          </SettingsRow>
        </div>
      </div>

      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Koordinat referensi per unit</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Titik asal untuk kalkulasi geofence</p>
        </div>
        <div className="flex flex-col">
          {devices.map((d, index) => (
            <SettingsRow key={d.id} label={d.name} sub={`${d.refLat}, ${d.refLng}`}>
               <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.000001"
                    value={d.refLat}
                    onChange={(e) => handleDeviceChange(index, "refLat", parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin}
                    className="border border-[#E5E9EF] rounded-md px-2 py-1 text-xs-sm w-[90px] outline-none"
                  />
                  <input
                    type="number"
                    step="0.000001"
                    value={d.refLng}
                    onChange={(e) => handleDeviceChange(index, "refLng", parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin}
                    className="border border-[#E5E9EF] rounded-md px-2 py-1 text-xs-sm w-[90px] outline-none"
                  />
                  <button 
                    onClick={() => handleSaveDevice(d)}
                    className="bg-white border border-[#E5E9EF] rounded-md px-3 py-1 text-xs-sm hover:bg-[#F8FAFC]"
                  >
                    Simpan
                  </button>
               </div>
            </SettingsRow>
          ))}
        </div>
      </div>

      {isAdmin && (
        <div className="flex justify-end pt-2">
          <Button 
            onClick={handleSaveSettings} 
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
