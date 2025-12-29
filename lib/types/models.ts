export type AppointmentStatus = "scheduled" | "confirmed" | "completed" | "cancelled" | "no-show"
export type MessageType = "confirmation" | "reminder_24h" | "reminder_1h" | "follow_up" | "custom"
export type MessageStatus = "pending" | "sent" | "delivered" | "read" | "failed"
export type WhatsAppConnectionStatus = "disconnected" | "connecting" | "connected" | "error"

// User/Business model
export interface User {
  id: string
  email: string
  businessName: string
  businessType?: "dentist" | "salon" | "clinic" | "other"
  phoneNumber?: string
  createdAt: Date
  updatedAt: Date
}

// WhatsApp connection model
export interface WhatsAppConnection {
  userId: string
  status: WhatsAppConnectionStatus
  connectedAt?: Date
  lastSeen?: Date
  phoneNumber?: string
  sessionData?: Record<string, unknown> // Encrypted session data
  provider: "whatsapp-web" | "whatsapp-cloud" // For future migration
  error?: string
  updatedAt: Date
}

// Client model
export interface Client {
  id: string
  userId: string // Business owner
  name: string
  phoneNumber: string // WhatsApp number with country code
  email?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
  lastAppointmentDate?: Date
  totalAppointments: number
  tags?: string[]
}

// Appointment model
export interface Appointment {
  id: string
  userId: string // Business owner
  clientId: string
  clientName: string // Denormalized for quick access
  clientPhone: string // Denormalized for quick access
  title?: string
  date: Date // Appointment date
  startTime: string // Format: "HH:mm"
  endTime: string // Format: "HH:mm"
  duration: number // In minutes
  status: AppointmentStatus
  notes?: string
  service?: string
  price?: number
  createdAt: Date
  updatedAt: Date
  cancelledAt?: Date
  cancelReason?: string
}

// Message Queue model
export interface MessageQueue {
  id: string
  userId: string
  appointmentId?: string
  clientId: string
  clientPhone: string
  messageType: MessageType
  message: string
  scheduledFor: Date
  status: MessageStatus
  attempts: number
  maxAttempts: number
  sentAt?: Date
  deliveredAt?: Date
  readAt?: Date
  error?: string
  createdAt: Date
  updatedAt: Date
}

// Stats/Analytics model
export interface BusinessStats {
  userId: string
  date: Date // Date for daily stats
  appointmentsScheduled: number
  appointmentsCompleted: number
  appointmentsCancelled: number
  appointmentsNoShow: number
  messagesSent: number
  messagesDelivered: number
  messagesFailed: number
  newClients: number
  revenue?: number
}
