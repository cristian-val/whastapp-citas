import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  orderBy,
} from "firebase/firestore"
import { db } from "../firebase/config"
import { COLLECTIONS, convertTimestamps } from "../firebase/collections"
import type { Appointment } from "../types/models"
import { ClientService } from "./client-service"
import { MessageService } from "./message-service"

export class AppointmentService {
  private clientService = new ClientService()
  private messageService = new MessageService()

  // Get appointments for a user within a date range
  async getAppointments(userId: string, startDate: Date, endDate: Date): Promise<Appointment[]> {
    const q = query(
      collection(db, COLLECTIONS.APPOINTMENTS),
      where("userId", "==", userId),
      where("date", ">=", Timestamp.fromDate(startDate)),
      where("date", "<=", Timestamp.fromDate(endDate)),
      orderBy("date", "asc"),
    )

    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...convertTimestamps(doc.data()),
    })) as Appointment[]
  }

  // Get upcoming appointments
  async getUpcomingAppointments(userId: string, limit = 5): Promise<Appointment[]> {
    const now = new Date()
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days ahead

    const appointments = await this.getAppointments(userId, now, endDate)
    return appointments.filter((apt) => apt.status === "scheduled" || apt.status === "confirmed").slice(0, limit)
  }

  // Create a new appointment
  async createAppointment(data: Omit<Appointment, "id" | "createdAt" | "updatedAt">): Promise<string> {
    const docRef = await addDoc(collection(db, COLLECTIONS.APPOINTMENTS), {
      ...data,
      date: Timestamp.fromDate(data.date),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    })

    const appointmentId = docRef.id

    // Increment client appointment count
    await this.clientService.incrementAppointmentCount(data.clientId)

    // Schedule automatic WhatsApp messages
    const fullAppointment = { ...data, id: appointmentId }
    await this.messageService.scheduleAppointmentMessages(fullAppointment)

    return appointmentId
  }

  // Update an appointment
  async updateAppointment(appointmentId: string, data: Partial<Appointment>): Promise<void> {
    const appointmentRef = doc(db, COLLECTIONS.APPOINTMENTS, appointmentId)

    const updateData: Record<string, unknown> = {
      ...data,
      updatedAt: Timestamp.now(),
    }

    if (data.date) {
      updateData.date = Timestamp.fromDate(data.date)
    }

    if (data.status === "cancelled" && !data.cancelledAt) {
      updateData.cancelledAt = Timestamp.now()
    }

    await updateDoc(appointmentRef, updateData)
  }

  // Delete an appointment
  async deleteAppointment(appointmentId: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTIONS.APPOINTMENTS, appointmentId))
  }

  // Get appointments by client
  async getClientAppointments(clientId: string): Promise<Appointment[]> {
    const q = query(
      collection(db, COLLECTIONS.APPOINTMENTS),
      where("clientId", "==", clientId),
      orderBy("date", "desc"),
    )

    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...convertTimestamps(doc.data()),
    })) as Appointment[]
  }

  // Get appointment statistics
  async getAppointmentStats(userId: string, startDate: Date, endDate: Date) {
    const appointments = await this.getAppointments(userId, startDate, endDate)

    return {
      total: appointments.length,
      scheduled: appointments.filter((a) => a.status === "scheduled").length,
      confirmed: appointments.filter((a) => a.status === "confirmed").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
      noShow: appointments.filter((a) => a.status === "no-show").length,
    }
  }
}
