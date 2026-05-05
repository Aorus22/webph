import { DashboardLayout } from "~/components/dashboard-layout";
import { SettingsUsersTab } from "~/components/settings-users-tab";
import { SettingsThresholdsTab } from "~/components/settings-thresholds-tab";
import { SettingsGeneralTab } from "~/components/settings-general-tab";
import { SettingsGPSTab } from "~/components/settings-gps-tab";
import { useState } from "react";
import type { LoaderFunctionArgs } from "react-router";
import { requireAuth } from "~/lib/server/auth-guard";
import { useLoaderData } from "react-router";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireAuth(request);
  return { user };
}

export function meta() {
  return [{ title: "Settings — BioChest" }];
}

export default function SettingsPage() {
  const { user } = useLoaderData<typeof loader>();
  const [activeTab, setActiveTab] = useState("stab-users");

  const tabs = [
    { id: "stab-general", label: "General" },
    { id: "stab-thresholds", label: "Thresholds" },
    { id: "stab-gps", label: "GPS" },
    { id: "stab-notif", label: "Notifications" },
    { id: "stab-users", label: "Users" },
    { id: "stab-devices", label: "Devices" },
  ];

  return (
    <DashboardLayout>
      <section className="rounded-2xl border border-[#abadaf]/15 bg-white p-5 sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#005f98] sm:text-3xl mb-6">
          Settings
        </h1>
        
        <div className="flex border-b border-[#abadaf]/20 mb-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 font-medium whitespace-nowrap ${
                activeTab === tab.id
                  ? "text-[#005f98] border-b-2 border-[#005f98]"
                  : "text-[#595c5e] hover:text-[#2c2f31]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div>
          {activeTab === "stab-users" ? (
            <SettingsUsersTab isAdmin={user.role === "admin"} />
          ) : activeTab === "stab-thresholds" ? (
            <SettingsThresholdsTab isAdmin={user.role === "admin"} />
          ) : activeTab === "stab-general" ? (
            <SettingsGeneralTab isAdmin={user.role === "admin"} />
          ) : activeTab === "stab-gps" ? (
            <SettingsGPSTab isAdmin={user.role === "admin"} />
          ) : (
            <div className="rounded-2xl border border-[#abadaf]/15 bg-white p-8">
              <h2 className="text-xl font-bold text-[#005f98]">
                {tabs.find((t) => t.id === activeTab)?.label}
              </h2>
              <p className="mt-2 text-sm text-[#595c5e]">Coming soon</p>
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}
