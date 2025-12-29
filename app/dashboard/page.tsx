"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/contexts/auth-context"
import { AppointmentService } from "@/lib/services/appointment-service"
import { ClientService } from "@/lib/services/client-service"
import { StatCard } from "@/components/dashboard/stat-card"
import { UpcomingAppointments } from "@/components/dashboard/upcoming-appointments"
import { Button } from "@/components/ui/button"
import { Calendar, Users, MessageSquare, TrendingUp, Plus } from "lucide-react"
import type { Appointment } from "@/lib/types/models"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([])
  const [stats, setStats] = useState({
    totalAppointments: 0,
    totalClients: 0,
    messagesSent: 0,
    completionRate: 0,
  })
  const [loading, setLoading] = useState(true)

  const appointmentService = new AppointmentService()
  const clientService = new ClientService()

  useEffect(() => {
    loadDashboardData()
  }, [user])

  const loadDashboardData = async () => {
    if (!user) return

    setLoading(true)
    try {
      const [upcoming, clients] = await Promise.all([
        appointmentService.getUpcomingAppointments(user.id, 5),
        clientService.getClients(user.id),
      ])

      // Get stats for current month
      const now = new Date()
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

      const monthStats = await appointmentService.getAppointmentStats(user.id, startOfMonth, endOfMonth)

      setUpcomingAppointments(upcoming)
      setStats({
        totalAppointments: monthStats.total,
        totalClients: clients.length,
        messagesSent: monthStats.total * 2, // Mock: estimate 2 messages per appointment
        completionRate: monthStats.total > 0 ? Math.round((monthStats.completed / monthStats.total) * 100) : 0,
      })
    } catch (error) {
      console.error("Failed to load dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-3">
          <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.businessName}</p>
        </div>
        <Button onClick={() => router.push("/dashboard/appointments")}>
          <Plus className="size-4 mr-2" />
          New Appointment
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Appointments This Month"
          value={stats.totalAppointments}
          description="Total scheduled"
          icon={Calendar}
        />
        <StatCard title="Total Clients" value={stats.totalClients} description="Active client base" icon={Users} />
        <StatCard
          title="Messages Sent"
          value={stats.messagesSent}
          description="WhatsApp notifications"
          icon={MessageSquare}
        />
        <StatCard
          title="Completion Rate"
          value={`${stats.completionRate}%`}
          description="Appointments completed"
          icon={TrendingUp}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="lg:col-span-4">
          <UpcomingAppointments appointments={upcomingAppointments} />
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="rounded-lg border p-6 space-y-4">
            <h3 className="font-semibold">Quick Actions</h3>
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent"
                onClick={() => router.push("/dashboard/appointments")}
              >
                <Calendar className="size-4 mr-2" />
                View Calendar
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent"
                onClick={() => router.push("/dashboard/clients")}
              >
                <Users className="size-4 mr-2" />
                Manage Clients
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent"
                onClick={() => router.push("/dashboard/whatsapp")}
              >
                <MessageSquare className="size-4 mr-2" />
                WhatsApp Settings
              </Button>
            </div>
          </div>

          <div className="rounded-lg border p-6 space-y-3">
            <h3 className="font-semibold">System Status</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">WhatsApp</span>
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-green-500"></span>
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Notifications</span>
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-green-500"></span>
                  Active
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Last Sync</span>
                <span className="text-muted-foreground">Just now</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
