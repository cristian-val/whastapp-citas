"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/contexts/auth-context"
import { AppointmentService } from "@/lib/services/appointment-service"
import { ClientService } from "@/lib/services/client-service"
import { AppointmentCalendar } from "@/components/appointments/appointment-calendar"
import { AppointmentDialog } from "@/components/appointments/appointment-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import type { Appointment, Client } from "@/lib/types/models"
import { startOfWeek, endOfWeek, addWeeks } from "date-fns"

export default function AppointmentsPage() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)

  const appointmentService = new AppointmentService()
  const clientService = new ClientService()

  const loadData = async () => {
    if (!user) return

    setLoading(true)
    try {
      // Load current week appointments
      const startDate = startOfWeek(new Date(), { weekStartsOn: 1 })
      const endDate = endOfWeek(addWeeks(startDate, 4)) // 4 weeks ahead

      const [appointmentsData, clientsData] = await Promise.all([
        appointmentService.getAppointments(user.id, startDate, endDate),
        clientService.getClients(user.id),
      ])

      setAppointments(appointmentsData)
      setClients(clientsData)
    } catch (error) {
      console.error("Failed to load data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [user])

  const handleSave = async (data: Partial<Appointment> & { clientId: string }) => {
    if (!user) return

    if (selectedAppointment) {
      await appointmentService.updateAppointment(selectedAppointment.id, data)
    } else {
      await appointmentService.createAppointment({
        ...data,
        userId: user.id,
        status: "scheduled",
      } as Omit<Appointment, "id" | "createdAt" | "updatedAt">)
    }

    await loadData()
    setSelectedAppointment(null)
    setSelectedDate(undefined)
  }

  const handleAddAppointment = (date?: Date) => {
    setSelectedAppointment(null)
    setSelectedDate(date)
    setDialogOpen(true)
  }

  const handleSelectAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setDialogOpen(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-3">
          <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading appointments...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground">Manage your appointment schedule</p>
        </div>
        <Button onClick={() => handleAddAppointment()}>
          <Plus className="size-4 mr-2" />
          New Appointment
        </Button>
      </div>

      <AppointmentCalendar
        appointments={appointments}
        onAddAppointment={handleAddAppointment}
        onSelectAppointment={handleSelectAppointment}
      />

      <AppointmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        appointment={selectedAppointment}
        clients={clients}
        onSave={handleSave}
        selectedDate={selectedDate}
      />
    </div>
  )
}
