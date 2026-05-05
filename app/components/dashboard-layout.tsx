import type { ReactNode } from "react";
import { Sidebar, SidebarSheet } from "~/components/sidebar";

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#F4F6F9] text-[#1A1D23]">
      <Sidebar />
      <div className="min-h-screen flex-1 bg-[#F4F6F9] lg:ml-[280px]">
        <header className="sticky top-0 z-40 border-b border-[#E5E9EF] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SidebarSheet />
              <span className="text-lg font-bold text-[#1A1D23]">BioChest</span>
            </div>
          </div>
        </header>
        <main className="min-h-[calc(100vh-65px)] overflow-y-auto p-4 sm:p-6 lg:min-h-screen lg:p-[40px_48px]">
          {children}
        </main>
      </div>
    </div>
  );
}
