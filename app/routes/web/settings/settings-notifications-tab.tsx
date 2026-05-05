import { useState, useEffect } from "react";
import { useTelemetryStore } from "~/store/telemetry-store";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface NotificationsTabProps {
  isAdmin: boolean;
}

export function SettingsNotificationsTab({ isAdmin }: NotificationsTabProps) {
  const pushToast = useTelemetryStore((state) => state.pushToast);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    notifyEmail: false,
    notifyWhatsApp: false,
    notifyApp: true,
    notifySMS: false,
    notifySuhu: true,
    notifyPH: true,
    notifyAmmonia: true,
    notifyGPS: true,
    quietHoursActive: false,
    quietHoursFrom: "22:00",
    quietHoursTo: "06:00",
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) {
            setSettings({
              notifyEmail: data.settings.notifyEmail,
              notifyWhatsApp: data.settings.notifyWhatsApp,
              notifyApp: data.settings.notifyApp,
              notifySMS: data.settings.notifySMS,
              notifySuhu: data.settings.notifySuhu,
              notifyPH: data.settings.notifyPH,
              notifyAmmonia: data.settings.notifyAmmonia,
              notifyGPS: data.settings.notifyGPS,
              quietHoursActive: data.settings.quietHoursActive,
              quietHoursFrom: data.settings.quietHoursFrom,
              quietHoursTo: data.settings.quietHoursTo,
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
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
        pushToast("Pengaturan notifikasi berhasil disimpan");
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
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Saluran notifikasi</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Pilih cara menerima alert</p>
        </div>
        <div className="flex flex-col">
          <SettingsRow label="Email" sub="admin@biochest.id">
            <Toggle checked={settings.notifyEmail} onChange={() => isAdmin && setSettings({...settings, notifyEmail: !settings.notifyEmail})} />
          </SettingsRow>
          <SettingsRow label="WhatsApp" sub="+62 812-xxxx-xxxx">
            <Toggle checked={settings.notifyWhatsApp} onChange={() => isAdmin && setSettings({...settings, notifyWhatsApp: !settings.notifyWhatsApp})} />
          </SettingsRow>
          <SettingsRow label="Notifikasi dalam aplikasi" sub="Banner di dashboard">
            <Toggle checked={settings.notifyApp} onChange={() => isAdmin && setSettings({...settings, notifyApp: !settings.notifyApp})} />
          </SettingsRow>
          <SettingsRow label="SMS" sub="Hanya untuk alert kritis">
            <Toggle checked={settings.notifySMS} onChange={() => isAdmin && setSettings({...settings, notifySMS: !settings.notifySMS})} />
          </SettingsRow>
        </div>
      </div>

      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Filter notifikasi per sensor</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Pilih sensor yang aktif mengirim alert</p>
        </div>
        <div className="flex flex-col">
          <SettingsRow label="Suhu">
            <Toggle checked={settings.notifySuhu} onChange={() => isAdmin && setSettings({...settings, notifySuhu: !settings.notifySuhu})} />
          </SettingsRow>
          <SettingsRow label="pH">
            <Toggle checked={settings.notifyPH} onChange={() => isAdmin && setSettings({...settings, notifyPH: !settings.notifyPH})} />
          </SettingsRow>
          <SettingsRow label="Amonia (NH₃)">
            <Toggle checked={settings.notifyAmmonia} onChange={() => isAdmin && setSettings({...settings, notifyAmmonia: !settings.notifyAmmonia})} />
          </SettingsRow>
          <SettingsRow label="GPS / Geofence">
            <Toggle checked={settings.notifyGPS} onChange={() => isAdmin && setSettings({...settings, notifyGPS: !settings.notifyGPS})} />
          </SettingsRow>
        </div>
      </div>

      <div className="bg-white border border-[#E5E9EF] rounded-xl overflow-hidden shadow-sm">
        <div className="px-[18px] py-[14px] border-b border-[#E5E9EF]">
          <h3 className="text-xs-sm font-medium text-[#1A1D23]">Jam tenang</h3>
          <p className="text-xs-sm text-[#6B7280] mt-0.5">Tahan alert non-kritis pada jam ini</p>
        </div>
        <div className="flex flex-col">
          <SettingsRow label="Aktifkan jam tenang">
            <Toggle checked={settings.quietHoursActive} onChange={() => isAdmin && setSettings({...settings, quietHoursActive: !settings.quietHoursActive})} />
          </SettingsRow>
          <SettingsRow label="Dari">
            <input type="time" name="quietHoursFrom" value={settings.quietHoursFrom} onChange={handleChange} className="border border-[#E5E9EF] rounded-md px-2 py-1 text-xs" />
          </SettingsRow>
          <SettingsRow label="Sampai">
            <input type="time" name="quietHoursTo" value={settings.quietHoursTo} onChange={handleChange} className="border border-[#E5E9EF] rounded-md px-2 py-1 text-xs" />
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
