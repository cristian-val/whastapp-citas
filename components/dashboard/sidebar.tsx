"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar, Users, MessageSquare, LayoutDashboard, LogOut } from "lucide-react"
import { useAuth } from "@/lib/contexts/auth-context"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Appointments", href: "/dashboard/appointments", icon: Calendar },
  { name: "Clients", href: "/dashboard/clients", icon: Users },
  { name: "WhatsApp", href: "/dashboard/whatsapp", icon: MessageSquare },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <div className="flex h-full flex-col gap-y-5 bg-sidebar border-r px-6 py-5">
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-xl bg-primary flex items-center justify-center">
          <Calendar className="size-6 text-primary-foreground" />
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-sm">Appointment Manager</span>
          <span className="text-xs text-muted-foreground line-clamp-1">{user?.businessName}</span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.name} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn("w-full justify-start gap-3", isActive && "bg-accent")}
              >
                <item.icon className="size-5" />
                {item.name}
              </Button>
            </Link>
          )
        })}
      </nav>

      <div className="border-t pt-4">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-destructive hover:text-destructive"
          onClick={logout}
        >
          <LogOut className="size-5" />
          Sign Out
        </Button>
      </div>
    </div>
  )
}
