import { addDoc, query, where, getDocs, updateDoc, doc, Timestamp, orderBy, limit } from "firebase/firestore"
import { getMessagesCollection, COLLECTIONS, convertTimestamps } from "../firebase/collections"
import { WhatsAppProviderFactory } from "./whatsapp/factory"
import type { MessageQueue, MessageType, Appointment } from "../types/models"
import { db } from "../firebase/config"

export class MessageService {
  private provider = WhatsAppProviderFactory.getDefaultProvider()

  // Queue a message for sending
  async queueMessage(params: {
    userId: string
    appointmentId?: string
    clientId: string
    clientPhone: string
    messageType: MessageType
    message: string
    scheduledFor: Date
  }): Promise<string> {
    const messageData: Omit<MessageQueue, "id"> = {
      ...params,
      status: "pending",
      attempts: 0,
      maxAttempts: 3,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const docRef = await addDoc(getMessagesCollection(), {
      ...messageData,
      scheduledFor: Timestamp.fromDate(params.scheduledFor),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    })

    return docRef.id
  }

  // Send pending messages
  async processPendingMessages(): Promise<void> {
    const now = new Date()
    const messagesQuery = query(
      getMessagesCollection(),
      where("status", "==", "pending"),
      where("scheduledFor", "<=", Timestamp.fromDate(now)),
      where("attempts", "<", 3),
      orderBy("scheduledFor", "asc"),
      limit(50),
    )

    const snapshot = await getDocs(messagesQuery)
    const messages = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...convertTimestamps(doc.data()),
    })) as MessageQueue[]

    for (const message of messages) {
      await this.sendMessage(message)
    }
  }

  // Send a single message
  private async sendMessage(message: MessageQueue): Promise<void> {
    try {
      const result = await this.provider.sendMessage({
        userId: message.userId,
        to: message.clientPhone,
        message: message.message,
        messageType: message.messageType,
        appointmentId: message.appointmentId,
      })

      const messageRef = doc(db, COLLECTIONS.MESSAGES, message.id)

      if (result.success) {
        await updateDoc(messageRef, {
          status: result.status,
          sentAt: result.sentAt ? Timestamp.fromDate(result.sentAt) : null,
          updatedAt: Timestamp.now(),
        })
      } else {
        await updateDoc(messageRef, {
          status: "failed",
          error: result.error,
          attempts: message.attempts + 1,
          updatedAt: Timestamp.now(),
        })
      }
    } catch (error) {
      const messageRef = doc(db, COLLECTIONS.MESSAGES, message.id)
      await updateDoc(messageRef, {
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown error",
        attempts: message.attempts + 1,
        updatedAt: Timestamp.now(),
      })
    }
  }

  // Generate message templates
  static generateMessage(type: MessageType, appointment: Appointment): string {
    const { clientName, date, startTime, service } = appointment
    const dateStr = new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })

    switch (type) {
      case "confirmation":
        return `Hi ${clientName}! Your appointment${service ? ` for ${service}` : ""} is confirmed for ${dateStr} at ${startTime}. See you then!`

      case "reminder_24h":
        return `Hi ${clientName}! Reminder: You have an appointment${service ? ` for ${service}` : ""} tomorrow at ${startTime}. Looking forward to seeing you!`

      case "reminder_1h":
        return `Hi ${clientName}! Your appointment${service ? ` for ${service}` : ""} is in 1 hour at ${startTime}. See you soon!`

      case "follow_up":
        return `Hi ${clientName}! Thank you for visiting us. We hope you had a great experience. Feel free to book your next appointment anytime!`

      default:
        return `Hi ${clientName}! This is a reminder about your appointment.`
    }
  }

  // Schedule automatic appointment messages
  async scheduleAppointmentMessages(appointment: Appointment): Promise<void> {
    const appointmentDateTime = new Date(appointment.date)
    appointmentDateTime.setHours(
      Number.parseInt(appointment.startTime.split(":")[0]),
      Number.parseInt(appointment.startTime.split(":")[1]),
    )

    // Confirmation message - send immediately
    await this.queueMessage({
      userId: appointment.userId,
      appointmentId: appointment.id,
      clientId: appointment.clientId,
      clientPhone: appointment.clientPhone,
      messageType: "confirmation",
      message: MessageService.generateMessage("confirmation", appointment),
      scheduledFor: new Date(),
    })

    // 24-hour reminder
    const reminder24h = new Date(appointmentDateTime)
    reminder24h.setHours(reminder24h.getHours() - 24)

    if (reminder24h > new Date()) {
      await this.queueMessage({
        userId: appointment.userId,
        appointmentId: appointment.id,
        clientId: appointment.clientId,
        clientPhone: appointment.clientPhone,
        messageType: "reminder_24h",
        message: MessageService.generateMessage("reminder_24h", appointment),
        scheduledFor: reminder24h,
      })
    }

    // 1-hour reminder
    const reminder1h = new Date(appointmentDateTime)
    reminder1h.setHours(reminder1h.getHours() - 1)

    if (reminder1h > new Date()) {
      await this.queueMessage({
        userId: appointment.userId,
        appointmentId: appointment.id,
        clientId: appointment.clientId,
        clientPhone: appointment.clientPhone,
        messageType: "reminder_1h",
        message: MessageService.generateMessage("reminder_1h", appointment),
        scheduledFor: reminder1h,
      })
    }
  }
}
