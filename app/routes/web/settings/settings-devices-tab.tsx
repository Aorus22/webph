import { useState, useEffect } from "react";
import { useTelemetryStore } from "~/store/telemetry-store";
import { Button } from "~/components/ui/button";

interface Device {
  id: string;
  name: string;
  location: string;
  firmware: string;
  lastPing: string | null;
}

interface DevicesTabProps {
  isAdmin: boolean;
}

export function SettingsDevicesTab({ isAdmin }: DevicesTabProps) {
  const pushToast = useTelemetryStore((state) => state.pushToast);
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<Device[]>([]);

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const res = await fetch("/api/devices");
        if (res.ok) {
          const data = await res.json();
          setDevices(data.devices || []);
        }
      } catch (err) {
        console.error("Failed to fetch devices:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDevices();
  }, []);

  const handleReboot = (deviceId: string) => {
    pushToast(`Perintah reboot dikirim ke unit ${deviceId}`);
    // Mock success after delay
    setTimeout(() => {
      pushToast(`Unit ${deviceId} berhasil direstart`);
    }, 2000);
  };

  const handleCheckUpdate = (deviceId: string) => {
    pushToast(`Memeriksa pembaruan untuk unit ${deviceId}...`);
    // Mock result
    setTimeout(() => {
      pushToast(`Unit ${deviceId} sudah menggunakan versi terbaru (v1.0.0)`);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#abadaf]/15 bg-white p-8">
        <p className="text-sm text-[#595c5e]">Memuat daftar perangkat...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Unit terdaftar</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Kelola hardware BioChest</p>
        </div>
        <div className="flex flex-col">
          {devices.map((device) => (
            <div key={device.id} className="flex items-center justify-between px-[18px] py-3 border-b border-[#E5E9EF] last:border-b-0">
              <div>
                <div className="text-xs-sm font-medium text-[#1A1D23]">{device.name}</div>
                <div className="text-xs-sm text-[#6B7280] mt-0.5">
                  {device.location} · Ping terakhir: {device.lastPing ? "2 menit lalu" : "Belum pernah"} · Sensor: Suhu, pH, NH₃, GPS
                </div>
              </div>
              <button 
                onClick={() => handleReboot(device.id)}
                className="bg-white border border-[#E5E9EF] rounded-md px-3 py-1.5 text-xs text-[#1A1D23] hover:bg-[#F8FAFC]"
              >
                Reboot
              </button>
            </div>
          ))}
          {devices.length === 0 && (
            <div className="px-[18px] py-8 text-center text-[#6B7280] text-xs">Tidak ada perangkat ditemukan.</div>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Firmware</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Versi saat ini: v2.4.1</p>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-[18px] py-3 border-b border-[#E5E9EF]">
            <div>
              <div className="text-xs-sm text-[#1A1D23]">Update firmware otomatis</div>
              <div className="text-xs-sm text-[#6B7280] mt-0.5">Diterapkan saat jam tenang</div>
            </div>
            <div className="w-9 h-5 rounded-full bg-[#2196F3] relative cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 left-[18px]" />
            </div>
          </div>
          <div className="flex items-center justify-between px-[18px] py-3">
            <div className="text-xs-sm text-[#1A1D23]">Cek pembaruan</div>
            <button 
              onClick={() => handleCheckUpdate("all")}
              className="bg-white border border-[#E5E9EF] rounded-md px-3 py-1.5 text-xs text-[#1A1D23] hover:bg-[#F8FAFC]"
            >
              Cek sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
