import { useState, useEffect } from "react";
import { useTelemetryStore } from "~/store/telemetry-store";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface Device {
  id: string;
  name: string;
  location: string;
  firmware: string;
  lastPing: string | null;
  isSimulationMachine: boolean;
  isActive: boolean;
  simulationInterval?: number;
}

const INTERVAL_OPTIONS = [
  { value: 60, label: '1 menit' },
  { value: 300, label: '5 menit' },
  { value: 900, label: '15 menit' },
  { value: 1800, label: '30 menit' },
  { value: 3600, label: '1 jam' },
  { value: 21600, label: '6 jam' },
  { value: 43200, label: '12 jam' },
  { value: 86400, label: '24 jam' },
];

interface DevicesTabProps {
  isAdmin: boolean;
}

export function SettingsDevicesTab({ isAdmin }: DevicesTabProps) {
  const pushToast = useTelemetryStore((state) => state.pushToast);
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<Device[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: "",
    name: "",
    location: "",
    type: "real",
    lat: "-7.5666",
    lng: "110.8167",
    simulationInterval: 3600,
  });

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

  const handleCopyUrl = (deviceId: string) => {
    const url = window.location.origin + "/api/ingest/" + deviceId;
    navigator.clipboard.writeText(url).then(() => {
      pushToast("URL endpoint " + deviceId + " disalin");
    }).catch(() => {
      pushToast("Gagal menyalin URL");
    });
  };

  const handleToggleActive = async (deviceId: string, current: boolean) => {
    try {
      const res = await fetch("/api/devices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deviceId, isActive: !current }),
      });
      if (res.ok) {
        setDevices((prev) =>
          prev.map((d) =>
            d.id === deviceId ? { ...d, isActive: !current } : d
          )
        );
        pushToast("Unit " + deviceId + " " + (!current ? "ON" : "OFF"));
      } else {
        pushToast("Gagal mengubah status");
      }
    } catch (err) {
      console.error(err);
      pushToast("Terjadi kesalahan sistem");
    }
  };

  const handleUpdateInterval = async (deviceId: string, interval: number) => {
    try {
      const res = await fetch("/api/devices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deviceId, simulationInterval: interval }),
      });
      if (res.ok) {
        setDevices((prev) =>
          prev.map((d) =>
            d.id === deviceId ? { ...d, simulationInterval: interval } : d
          )
        );
        pushToast("Interval kirim data diubah");
      } else {
        pushToast("Gagal mengubah interval");
      }
    } catch (err) {
      console.error(err);
      pushToast("Terjadi kesalahan sistem");
    }
  };

  const handleAddDevice = async () => {
    if (!form.id || !form.name) {
      pushToast("ID dan Nama perangkat wajib diisi");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          name: form.name,
          location: form.location || "Unknown",
          isSimulationMachine: form.type === "simulasi",
          simulationInterval: form.type === "simulasi" ? form.simulationInterval : undefined,
          refLat: parseFloat(form.lat) || 0,
          refLng: parseFloat(form.lng) || 0,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setDevices((prev) => [...prev, data.device]);
        setShowForm(false);
        setForm({ id: "", name: "", location: "", type: "real", lat: "-7.5666", lng: "110.8167", simulationInterval: 3600 });
        pushToast("Perangkat " + form.name + " berhasil ditambahkan");
      } else {
        const data = await res.json();
        pushToast(data.error || "Gagal tambah perangkat");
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
        <p className="text-sm text-[#595c5e]">Memuat daftar perangkat...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF] flex items-center justify-between">
          <div>
            <h3 className="text-xs-sm font-medium text-[#1A1D23]">Unit terdaftar</h3>
            <p className="text-xs-sm text-[#6B7280] mt-0.5">Kelola hardware BioChest</p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-[#2196F3] text-white text-xs font-medium px-3 py-1.5 rounded-md hover:bg-[#1976D2]"
            >
              + Tambah
            </button>
          )}
        </div>

        {showForm && (
          <div className="px-[18px] py-4 border-b border-[#E5E9EF] bg-[#F8FAFC]">
            <div className="grid grid-cols-3 gap-3 mb-3">
              <div>
                <label className="text-[10px] font-medium text-[#6B7280] block mb-1">ID Sensor</label>
                <input
                  value={form.id}
                  onChange={(e) => setForm({ ...form, id: e.target.value })}
                  placeholder="cth: 1042"
                  className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-full outline-none focus:border-[#2196F3]"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-[#6B7280] block mb-1">Nama</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="cth: BioBox #1042"
                  className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-full outline-none focus:border-[#2196F3]"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-[#6B7280] block mb-1">Lokasi</label>
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="cth: Warehouse A"
                  className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-full outline-none focus:border-[#2196F3]"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-[#6B7280] block mb-1">Tipe</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-full cursor-pointer outline-none focus:border-[#2196F3]"
                >
                  <option value="real">Real</option>
                  <option value="simulasi">Simulasi</option>
                </select>
              </div>
              {form.type === "simulasi" && (
                <div>
                  <label className="text-[10px] font-medium text-[#6B7280] block mb-1">Interval Kirim</label>
                  <select
                    value={form.simulationInterval}
                    onChange={(e) => setForm({ ...form, simulationInterval: parseInt(e.target.value) })}
                    className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-full cursor-pointer outline-none focus:border-[#2196F3]"
                  >
                    {INTERVAL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="text-[10px] font-medium text-[#6B7280] block mb-1">Latitude</label>
                <input
                  value={form.lat}
                  onChange={(e) => setForm({ ...form, lat: e.target.value })}
                  placeholder="-7.5666"
                  className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-full outline-none focus:border-[#2196F3]"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-[#6B7280] block mb-1">Longitude</label>
                <input
                  value={form.lng}
                  onChange={(e) => setForm({ ...form, lng: e.target.value })}
                  placeholder="110.8167"
                  className="border border-[#E5E9EF] rounded-md px-2.5 py-1.5 text-xs text-[#1A1D23] bg-white w-full outline-none focus:border-[#2196F3]"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowForm(false)}
                className="bg-white border border-[#E5E9EF] rounded-md px-3 py-1.5 text-xs text-[#1A1D23] hover:bg-[#F8FAFC]"
              >
                Batal
              </button>
              <button
                onClick={handleAddDevice}
                disabled={saving}
                className="bg-[#2196F3] text-white text-xs font-medium px-4 py-1.5 rounded-md hover:bg-[#1976D2] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col">
          {devices.map((device) => (
            <div key={device.id} className={"flex items-center justify-between px-[18px] py-3 border-b border-[#E5E9EF] last:border-b-0 " + (!device.isActive ? "opacity-40" : "")}>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs-sm font-medium text-[#1A1D23]">{device.name}</span>
                  <span className={"text-[10px] px-1.5 py-0.5 rounded font-medium " + (device.isSimulationMachine
                    ? "bg-[#FFF3E0] text-[#E65100]"
                    : "bg-[#E3F2FD] text-[#1565C0]"
                  )}>
                    {device.isSimulationMachine ? "Simulasi" : "Real"}
                  </span>
                  {!device.isActive && (
                    <span className="text-[10px] text-[#9E9E9E] font-medium">OFF</span>
                  )}
                </div>
                <div className="text-xs-sm text-[#6B7280] mt-0.5">
                  {device.location} · Ping terakhir: {device.lastPing ? "2 menit lalu" : "Belum pernah"} · Sensor: Suhu, pH, NH₃, GPS
                </div>
                {device.isSimulationMachine ? (
                  <div className="flex items-center gap-2 mt-1">
                    {device.isActive ? (
                      <>
                        <span className="text-[10px] text-[#6B7280]">Kirim setiap</span>
                        <select
                          value={device.simulationInterval || 3600}
                          onChange={(e) => handleUpdateInterval(device.id, parseInt(e.target.value))}
                          className="border border-[#E5E9EF] rounded-md px-1.5 py-0.5 text-[10px] text-[#1A1D23] bg-white cursor-pointer outline-none focus:border-[#2196F3]"
                        >
                          {INTERVAL_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </>
                    ) : (
                      <span className="text-[10px] text-[#9E9E9E]">Perangkat nonaktif</span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 mt-1">
                    {device.isActive ? (
                      <>
                        <code className="text-[10px] bg-[#F5F5F5] px-1.5 py-0.5 rounded text-[#6B7280]">
                          POST /api/ingest/{device.id}
                        </code>
                        <button
                          onClick={() => handleCopyUrl(device.id)}
                          className="text-[10px] text-[#2196F3] hover:text-[#1976D2] font-medium"
                          title="Salin URL endpoint"
                        >
                          Copy URL
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-[#9E9E9E]">Endpoint nonaktif</span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-center">
                  <Toggle
                    checked={device.isActive}
                    onChange={() => handleToggleActive(device.id, device.isActive)}
                  />
                  <span className="text-[9px] text-[#6B7280] mt-0.5">{device.isActive ? "ON" : "OFF"}</span>
                </div>
                <button 
                  onClick={() => {}}
                  className="bg-white border border-[#E5E9EF] rounded-md px-3 py-1.5 text-xs text-[#1A1D23] hover:bg-[#F8FAFC]"
                >
                  Reboot
                </button>
              </div>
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
              onClick={() => {}}
              className="bg-white border border-[#E5E9EF] rounded-md px-3 py-1.5 text-xs text-[#1A1D23] hover:bg-[#F8FAFC]"
            >
              Cek sekarang
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Contoh Payload API</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Format JSON yang harus dikirim mesin ke endpoint</p>
        </div>
        <div className="px-[18px] py-4">
          <p className="text-xs text-[#6B7280] mb-2">Method: <span className="font-mono font-bold text-[#1A1D23]">POST</span></p>
          <p className="text-xs text-[#6B7280] mb-2">URL: <span className="font-mono font-bold text-[#2196F3]">https://domain-anda/api/ingest/{`{id}`}</span></p>
          <p className="text-xs text-[#6B7280] mb-2">Content-Type: <span className="font-mono font-bold text-[#1A1D23]">application/json</span></p>
          <pre className="text-[11px] bg-[#F5F7F9] border border-[#E5E9EF] rounded-lg p-3 overflow-x-auto text-[#1A1D23] leading-relaxed">
{`{
  "ph": 6.8,
  "temp": 4.2,
  "gas": 12.5,
  "lat": -7.5561,
  "lng": 110.8317,
  "freshness": 85.0,
  "condition": "Good",
  "status": "Stable"
}`}</pre>
          <div className="mt-3 text-[10px] text-[#6B7280] space-y-0.5">
            <p><span className="font-medium text-[#1A1D23]">ph</span> — Tingkat pH (0-14)</p>
            <p><span className="font-medium text-[#1A1D23]">temp</span> — Suhu dalam °C</p>
            <p><span className="font-medium text-[#1A1D23]">gas</span> — Kadar amonia dalam ppm</p>
            <p><span className="font-medium text-[#1A1D23]">lat, lng</span> — Koordinat GPS</p>
            <p><span className="font-medium text-[#1A1D23]">freshness</span> — Tingkat kesegaran (0-100)</p>
            <p><span className="font-medium text-[#1A1D23]">condition</span> — Excellent / Good / Fair / Poor</p>
            <p><span className="font-medium text-[#1A1D23]">status</span> — Stable / Warning</p>
          </div>
        </div>
      </div>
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
