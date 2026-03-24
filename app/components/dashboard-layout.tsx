import type { ReactNode } from "react"
import { Sidebar } from "~/components/sidebar"

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#f5f7f9] text-[#2c2f31]">
      <Sidebar />
      <main className="ml-64 min-h-screen flex-1 overflow-y-auto bg-[#fdfcf8] p-8 lg:p-12">
        {children}
      </main>
    </div>
  )
}
