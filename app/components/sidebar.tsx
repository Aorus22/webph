import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router";
import { cn } from "~/lib/utils";

type NavigationItem = {
  label: string;
  icon: string;
  to: string;
};

const navigationItems: NavigationItem[] = [
  { label: "Dashboard", icon: "dashboard", to: "/" },
  { label: "Existing BioChests", icon: "package_2", to: "/boxes" },
  { label: "Alerts", icon: "notifications_active", to: "/alerts" },
  { label: "Reports", icon: "assessment", to: "/reports" },
  { label: "Settings", icon: "settings", to: "/settings" },
];

export function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 z-50 hidden h-screen w-[260px] flex-col border-r border-slate-200 bg-white lg:flex">
      <SidebarContent />
    </aside>
  );
}

export function SidebarSheet() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const menuContent = (
    <>
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[100] bg-slate-900/40 transition-opacity lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed top-0 left-0 z-[110] flex h-screen w-[84vw] max-w-72 flex-col border-r border-slate-200 bg-white shadow-2xl transition-transform duration-300 lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent onNavigate={() => setOpen(false)} />
      </aside>
    </>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden"
        aria-label="Open navigation"
      >
        <span className="material-symbols-outlined">menu</span>
      </button>

      {mounted && createPortal(menuContent, document.body)}
    </>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const [unreadAlertCount, setUnreadAlertCount] = useState(0);
  const location = useLocation();

  useEffect(() => {
    // Initial fetch for unread alerts
    const fetchCount = async () => {
      try {
        const response = await fetch("/api/alerts?resolved=false");
        const data = await response.json();
        if (data.ok) {
          setUnreadAlertCount(data.alerts.length);
        }
      } catch (error) {
        console.error("Failed to fetch alert count:", error);
      }
    };

    fetchCount();

    // Subscribe to SSE stream for real-time alert updates
    const eventSource = new EventSource("/api/stream");
    
    eventSource.addEventListener("alert", (event) => {
      try {
        const alert = JSON.parse(event.data);
        if (!alert.resolved) {
          setUnreadAlertCount((prev) => prev + 1);
        }
      } catch (e) {
        console.error("Failed to parse alert event", e);
      }
    });

    return () => {
      eventSource.close();
    };
  }, []);

  // Optionally re-fetch when navigating to alerts page (to sync if resolved elsewhere)
  useEffect(() => {
    if (location.pathname === "/alerts") {
      fetch("/api/alerts?resolved=false")
        .then(res => res.json())
        .then(data => {
          if (data.ok) setUnreadAlertCount(data.alerts.length);
        });
    }
  }, [location.pathname]);

  return (
    <>
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-200">
        <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center">
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
        </div>
        <span className="text-lg font-semibold text-slate-900">BioChest</span>
      </div>

      <nav className="flex-1 py-2">
        {navigationItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-5 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "text-slate-900 bg-slate-100 border-r-2 border-slate-900"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              )
            }
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center">
                <span className="material-symbols-outlined !text-xl mr-2">{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.label === "Alerts" && unreadAlertCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-medium text-white">
                  {unreadAlertCount}
                </span>
              )}
            </div>
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-slate-200 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-sm font-medium text-white">
          AU
        </div>
        <div>
          <p className="text-sm font-medium text-slate-900">Admin User</p>
          <p className="text-xs text-slate-500">Warehouse A</p>
        </div>
      </div>
    </>
  );
}
