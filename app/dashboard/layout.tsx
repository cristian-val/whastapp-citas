import type React from "react"

import { AuthGuard } from "@/components/auth-guard"
import { Sidebar } from "@/components/dashboard/sidebar"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden">
        <div className="w-64 flex-shrink-0">
          <Sidebar />
        </div>
        <main className="flex-1 overflow-y-auto bg-background">
          <div className="container max-w-7xl mx-auto p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </AuthGuard>
  )
}
