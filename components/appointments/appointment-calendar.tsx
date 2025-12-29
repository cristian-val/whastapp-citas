"use client"

import { cn } from "@/lib/utils"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import type { Appointment } from "@/lib/types/models"
import { format, startOfWeek, addDays, isSameDay, addWeeks, subWeeks } from "date-fns"

interface AppointmentCalendarProps {
  appointments: Appointment[]
  onAddAppointment: (date: Date) => void
  onSelectAppointment: (appointment: Appointment) => void
}

export function AppointmentCalendar({ appointments, onAddAppointment, onSelectAppointment }: AppointmentCalendarProps) {
  const [currentWeek, setCurrentWeek] = useState(new Date())

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }) // Monday
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getAppointmentsForDay = (date: Date) => {
    return appointments.filter((apt) => isSameDay(new Date(apt.date), date))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-500"
      case "confirmed":
        return "bg-green-500"
      case "completed":
        return "bg-gray-400"
      case "cancelled":
        return "bg-red-500"
      case "no-show":
        return "bg-orange-500"
      default:
        return "bg-gray-400"
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}>
            <ChevronLeft className="size-4" />
          </Button>
          <h2 className="font-semibold text-lg">
            {format(weekStart, "MMM d")} - {format(addDays(weekStart, 6), "MMM d, yyyy")}
          </h2>
          <Button variant="outline" size="sm" onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <Button size="sm" onClick={() => setCurrentWeek(new Date())}>
          Today
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, idx) => {
          const dayAppointments = getAppointmentsForDay(day)
          const isToday = isSameDay(day, new Date())

          return (
            <div key={idx} className={cn("min-h-[200px] border rounded-lg p-3", isToday && "ring-2 ring-primary")}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-xs text-muted-foreground uppercase">{format(day, "EEE")}</div>
                  <div className={cn("text-lg font-semibold", isToday && "text-primary")}>{format(day, "d")}</div>
                </div>
                <Button variant="ghost" size="sm" className="size-7 p-0" onClick={() => onAddAppointment(day)}>
                  <Plus className="size-4" />
                </Button>
              </div>

              <div className="space-y-1.5">
                {dayAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    onClick={() => onSelectAppointment(apt)}
                    className="p-2 rounded-md bg-muted hover:bg-muted/80 cursor-pointer text-xs border-l-2 border-l-primary"
                  >
                    <div className="font-medium line-clamp-1">{apt.clientName}</div>
                    <div className="text-muted-foreground">{apt.startTime}</div>
                    {apt.service && <div className="text-muted-foreground line-clamp-1">{apt.service}</div>}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex items-center gap-4 mt-6 flex-wrap">
        <div className="text-sm font-medium">Status:</div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded-full bg-blue-500" />
          <span className="text-sm text-muted-foreground">Scheduled</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded-full bg-green-500" />
          <span className="text-sm text-muted-foreground">Confirmed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded-full bg-gray-400" />
          <span className="text-sm text-muted-foreground">Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded-full bg-red-500" />
          <span className="text-sm text-muted-foreground">Cancelled</span>
        </div>
      </div>
    </Card>
  )
}
