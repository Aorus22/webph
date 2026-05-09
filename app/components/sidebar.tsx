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
    <aside className="fixed top-0 left-0 z-50 hidden h-screen w-[280px] flex-col border-r border-[#E5E9EF] bg-white lg:flex">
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
        className={`fixed inset-0 z-[100] bg-[#132234]/45 transition-opacity lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed top-0 left-0 z-[110] flex h-screen w-[84vw] max-w-72 flex-col border-r border-[#E5E9EF] bg-white shadow-2xl transition-transform duration-300 lg:hidden ${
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
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#abadaf]/30 bg-white text-[#2c2f31] lg:hidden"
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
  const [profileOpen, setProfileOpen] = useState(false);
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
      <div className="flex items-center gap-[14px] px-[24px] py-[24px] border-b border-[#E5E9EF]">
        <div className="w-11 h-11 rounded-[10px] bg-[#2196F3] flex items-center justify-center">
          <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
        </div>
        <span className="text-xl font-extrabold text-[#1A1D23]">BioChest</span>
      </div>

      <nav className="flex-1 py-[10px]">
        {navigationItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-[12px] px-[24px] py-[12px] text-sm font-bold tracking-[0.5px] uppercase transition-all",
                isActive
                  ? "text-[#2196F3] bg-[#E3F2FD] border-r-[5px] border-[#2196F3]"
                  : "text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#1A1D23]"
              )
            }
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center">
                <span className="material-symbols-outlined !text-2xl mr-[14px] shrink-0">{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.label === "Alerts" && unreadAlertCount > 0 && (
                <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-2xs font-bold text-white">
                  {unreadAlertCount}
                </span>
              )}
            </div>
          </NavLink>
        ))}
      </nav>

      <div className="relative px-[24px] py-[20px] border-t border-[#E5E9EF]">
        <button
          onClick={() => setProfileOpen(!profileOpen)}
          className="flex w-full items-center gap-[12px] text-left"
        >
          <div className="w-10 h-10 rounded-full bg-[#667eea] flex items-center justify-center text-sm font-bold text-white shrink-0">
            AU
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[#1A1D23]">Admin User</p>
            <p className="text-xs-sm font-medium text-[#6B7280]">Warehouse A</p>
          </div>
          <span className="material-symbols-outlined text-[#6B7280] !text-lg">
            {profileOpen ? "expand_less" : "expand_more"}
          </span>
        </button>

        {profileOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
            <div className="absolute bottom-full left-[24px] right-[24px] mb-1 bg-white border border-[#E5E9EF] rounded-lg shadow-lg overflow-hidden z-50">
              <button
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  window.location.href = "/login";
                }}
                className="flex w-full items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#EF4444] hover:bg-[#FEF2F2] transition-colors"
              >
                <span className="material-symbols-outlined !text-lg">logout</span>
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
