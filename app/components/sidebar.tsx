const navigationItems = [
  { label: "Dashboard", icon: "dashboard", active: true },
  { label: "Existing Boxes", icon: "package_2", active: false },
  { label: "Alerts", icon: "notifications_active", active: false },
  { label: "Reports", icon: "assessment", active: false },
  { label: "Settings", icon: "settings", active: false },
]

export function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 z-50 flex h-screen w-64 flex-col border-r border-[#abadaf]/15 bg-[#eef1f3] py-6">
      <div className="mb-10 flex items-center gap-3 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#005f98] to-[#2aa7ff] shadow-lg">
          <span
            className="material-symbols-outlined text-white"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            package_2
          </span>
        </div>
        <span className="text-xl font-bold text-[#2c2f31]">BioBox</span>
      </div>

      <nav className="flex-1 space-y-1">
        {navigationItems.map((item) => (
          <a
            key={item.label}
            href="#"
            className={
              item.active
                ? "flex items-center border-r-4 border-[#00A3FF] bg-white/50 px-6 py-3 font-bold text-[#00A3FF]"
                : "flex items-center px-6 py-3 text-[#2c2f31]/60 transition-colors duration-200 hover:bg-white/40 hover:text-[#00A3FF]"
            }
          >
            <span className="material-symbols-outlined mr-3">{item.icon}</span>
            <span className="text-[0.75rem] uppercase tracking-wider">
              {item.label}
            </span>
          </a>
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
    </aside>
  )
}
