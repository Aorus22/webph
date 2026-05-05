import type { ReactNode } from "react";
import { Sidebar, SidebarSheet } from "~/components/sidebar";

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar />
      <div className="flex-1 lg:ml-[260px]">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SidebarSheet />
              <span className="text-lg font-semibold text-slate-900">BioChest</span>
            </div>
          </div>
        </header>
        <main className="min-h-[calc(100vh-65px)] overflow-y-auto p-4 sm:p-6 lg:min-h-screen lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
