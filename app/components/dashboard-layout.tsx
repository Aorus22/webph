import type { ReactNode } from "react";
import { Sidebar, SidebarSheet } from "~/components/sidebar";

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#f5f7f9] text-[#2c2f31]">
      <Sidebar />
      <div className="min-h-screen flex-1 bg-[#fdfcf8] lg:ml-64">
        <header className="sticky top-0 z-40 border-b border-[#abadaf]/20 bg-[#fdfcf8]/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SidebarSheet />
              <span className="text-lg font-bold text-[#005f98]">BioChest</span>
            </div>
          </div>
        </header>
        <main className="min-h-[calc(100vh-65px)] overflow-y-auto p-4 sm:p-6 lg:min-h-screen lg:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
