import { DashboardLayout } from "~/components/dashboard-layout";
import { SettingsUsersTab } from "~/routes/web/settings/settings-users-tab";
import { SettingsThresholdsTab } from "~/routes/web/settings/settings-thresholds-tab";
import { SettingsGeneralTab } from "~/routes/web/settings/settings-general-tab";
import { SettingsGPSTab } from "~/routes/web/settings/settings-gps-tab";
import { SettingsNotificationsTab } from "~/routes/web/settings/settings-notifications-tab";
import { SettingsDevicesTab } from "~/routes/web/settings/settings-devices-tab";
import type { LoaderFunctionArgs } from "react-router";
import { requireAuth } from "~/lib/server/auth-guard";
import { useLoaderData, useSearchParams } from "react-router";
import { cn } from "~/lib/utils";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireAuth(request);
  return { user };
}

export function meta() {
  return [{ title: "Settings — BioChest" }];
}

export default function SettingsPage() {
  const { user } = useLoaderData<typeof loader>();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "general";

  const tabs = [
    { id: "general", label: "Umum" },
    { id: "thresholds", label: "Batas sensor" },
    { id: "gps", label: "GPS & zona" },
    { id: "notifications", label: "Notifikasi" },
    { id: "users", label: "Pengguna" },
    { id: "devices", label: "Perangkat" },
  ];

  const setActiveTab = (id: string) => {
    setSearchParams({ tab: id });
  };

  const isAdmin = user.role === "admin";

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#1A1D23] mb-1">Settings</h1>
          <p className="text-sm text-[#6B7280]">Konfigurasi sistem monitoring BioChest.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[160px_1fr] gap-4">
          {/* Settings Sidebar Nav */}
          <aside className="shrink-0">
            <nav className="flex lg:flex-col gap-0.5">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-all text-left whitespace-nowrap",
                    activeTab === tab.id
                      ? "bg-white text-[#2196F3] border border-[#E5E9EF] shadow-sm"
                      : "text-[#6B7280] hover:text-[#1A1D23]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Settings Content Body */}
          <main className="flex flex-col gap-3.5 min-w-0">
            {activeTab === "users" ? (
              <SettingsUsersTab isAdmin={isAdmin} />
            ) : activeTab === "thresholds" ? (
              <SettingsThresholdsTab isAdmin={isAdmin} />
            ) : activeTab === "general" ? (
              <SettingsGeneralTab isAdmin={isAdmin} />
            ) : activeTab === "gps" ? (
              <SettingsGPSTab isAdmin={isAdmin} />
            ) : activeTab === "notifications" ? (
              <SettingsNotificationsTab isAdmin={isAdmin} />
            ) : activeTab === "devices" ? (
              <SettingsDevicesTab isAdmin={isAdmin} />
            ) : (
              <div className="bg-white border border-[#E5E9EF] rounded-xl p-8 text-center shadow-sm">
                <p className="text-[#6B7280] text-sm">Konten tidak ditemukan</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </DashboardLayout>
  );
}
