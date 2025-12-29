import type { MessageType, MessageStatus } from "@/lib/types/models"

// Abstract provider interface for WhatsApp messaging
export interface WhatsAppProvider {
  // Connection management
  connect(userId: string): Promise<ConnectionResult>
  disconnect(userId: string): Promise<void>
  getConnectionStatus(userId: string): Promise<ConnectionStatus>
  refreshConnection(userId: string): Promise<void>

  // Messaging
  sendMessage(params: SendMessageParams): Promise<SendMessageResult>

  // QR code generation (for WhatsApp Web)
  generateQRCode?(userId: string): Promise<QRCodeResult>
}

export interface ConnectionResult {
  success: boolean
  status: "connected" | "disconnected" | "connecting" | "error"
  phoneNumber?: string
  error?: string
}

export interface ConnectionStatus {
  isConnected: boolean
  phoneNumber?: string
  lastSeen?: Date
  error?: string
}

export interface SendMessageParams {
  userId: string
  to: string // Phone number with country code
  message: string
  messageType: MessageType
  appointmentId?: string
}

export interface SendMessageResult {
  success: boolean
  messageId?: string
  status: MessageStatus
  error?: string
  sentAt?: Date
}

export interface QRCodeResult {
  qrCode: string // Base64 or SVG string
  expiresAt: Date
}

// Provider configuration
export interface ProviderConfig {
  type: "whatsapp-web" | "whatsapp-cloud"
  credentials?: {
    apiKey?: string
    phoneNumberId?: string
    webhookUrl?: string
  }
}
