import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router";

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
    <aside className="fixed top-0 left-0 z-50 hidden h-screen w-64 flex-col border-r border-[#abadaf]/15 bg-[#eef1f3] py-6 lg:flex">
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
        className={`fixed top-0 left-0 z-[110] flex h-screen w-[84vw] max-w-72 flex-col border-r border-[#abadaf]/15 bg-[#eef1f3] py-6 shadow-2xl transition-transform duration-300 lg:hidden ${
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
  return (
    <>
      <div className="mb-8 flex items-center gap-3 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#005f98] to-[#2aa7ff] shadow-lg">
          <span
            className="material-symbols-outlined text-white"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            package_2
          </span>
        </div>
        <span className="text-xl font-bold text-[#2c2f31]">BioChest</span>
      </div>

      <nav className="flex-1 space-y-1">
        {navigationItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              isActive
                ? "flex items-center border-r-4 border-[#00A3FF] bg-white/55 px-6 py-3 font-bold text-[#00A3FF]"
                : "flex items-center px-6 py-3 text-[#2c2f31]/65 transition-colors duration-200 hover:bg-white/40 hover:text-[#00A3FF]"
            }
          >
            <span className="material-symbols-outlined mr-3">{item.icon}</span>
            <span className="text-[0.75rem] uppercase tracking-wider">
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-[#abadaf]/10 px-6 pt-6">
        <div className="flex items-center gap-3">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQDymKpj2Ht3GRgX7netJmM_koEGty6bDfeOHQD5gDbyr9K_phwvitHFtsSF078GwOEoB0GQfwDQNzoxvDz4lpZbggJAQWLQULFGKsNPkbQKkzkKoAQiWSiGu2enJtpLLyotV3CH0ubKkMJlmxCHPe_TgiwNyKa6T10w59ZgGumfPOekemqhIfkmCm15EZ_SckLnDmfzbzX21lbG8DlRtFUIWZVurVDw9ab6bBzTjgI32DNyKlFF4KFf2kD0qcaNGrFhIDOE10GlL-"
            alt="Admin User profile picture"
            className="h-10 w-10 rounded-full border-2 border-[#2aa7ff]/20"
          />
          <div className="overflow-hidden">
            <p className="truncate text-sm font-bold text-[#2c2f31]">Admin User</p>
            <p className="truncate text-[0.65rem] text-[#595c5e]">Warehouse A</p>
          </div>
        </div>
      </div>
    </>
  );
}

