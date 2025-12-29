import type {
  WhatsAppProvider,
  ConnectionResult,
  ConnectionStatus,
  SendMessageParams,
  SendMessageResult,
  QRCodeResult,
} from "./types"

export class WhatsAppWebProvider implements WhatsAppProvider {
  async connect(userId: string): Promise<ConnectionResult> {
    console.log(`[WhatsApp Web] Connecting for user: ${userId}`)

    try {
      const response = await fetch("/api/whatsapp/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })

      const data = await response.json()

      if (!response.ok || data.error) {
        console.log("[WhatsApp Web] Connection API response:", data)
        return {
          success: false,
          status: "connecting",
          error: data.error || data.details || "Connection failed",
        }
      }

      return {
        success: data.success,
        status: data.status as "connected" | "connecting",
      }
    } catch (error) {
      console.log("[WhatsApp Web] Connection fetch failed:", error)
      return {
        success: false,
        status: "connecting",
        error: error instanceof Error ? error.message : "Connection failed",
      }
    }
  }

  async disconnect(userId: string): Promise<void> {
    console.log(`[WhatsApp Web] Disconnecting for user: ${userId}`)

    try {
      const response = await fetch("/api/whatsapp/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })

      const data = await response.json()

      if (!response.ok || data.error) {
        console.log("[WhatsApp Web] Disconnect response:", data)
      }
    } catch (error) {
      console.log("[WhatsApp Web] Disconnect fetch failed:", error)
    }
  }

  async getConnectionStatus(userId: string): Promise<ConnectionStatus> {
    try {
      const response = await fetch(`/api/whatsapp/status?userId=${encodeURIComponent(userId)}`)
      const data = await response.json()

      if (!response.ok || data.error) {
        console.log("[WhatsApp Web] Status API response:", data)
        return {
          isConnected: false,
          lastSeen: new Date(),
        }
      }

      return {
        isConnected: data.isConnected || false,
        phoneNumber: data.phoneNumber,
        lastSeen: new Date(),
      }
    } catch (error) {
      console.log("[WhatsApp Web] Status fetch failed:", error)
      return {
        isConnected: false,
        lastSeen: new Date(),
      }
    }
  }

  async refreshConnection(userId: string): Promise<void> {
    console.log(`[WhatsApp Web] Refreshing connection for user: ${userId}`)
    await this.getConnectionStatus(userId)
  }

  async sendMessage(params: SendMessageParams): Promise<SendMessageResult> {
    console.log(`[WhatsApp Web] Sending message to ${params.to}:`, params.message)

    try {
      const response = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: params.userId,
          to: params.to,
          message: params.message,
        }),
      })

      const data = await response.json()

      if (!response.ok || data.error) {
        console.log("[WhatsApp Web] Send API response:", data)
        return {
          success: false,
          status: "failed",
          error: data.error || data.details || "Send failed",
        }
      }

      return {
        success: data.success,
        messageId: data.messageId,
        status: data.status,
        sentAt: new Date(data.sentAt),
      }
    } catch (error) {
      console.log("[WhatsApp Web] Send fetch failed:", error)
      return {
        success: false,
        status: "failed",
        error: error instanceof Error ? error.message : "Send failed",
      }
    }
  }

  async generateQRCode(userId: string): Promise<QRCodeResult> {
    try {
      const response = await fetch(`/api/whatsapp/status?userId=${encodeURIComponent(userId)}`)
      const data = await response.json()

      if (!response.ok || data.error) {
        console.log("[WhatsApp Web] QR code API response:", data)
        return {
          qrCode: null,
          expiresAt: new Date(),
        }
      }

      return {
        qrCode: data.qrCode || null,
        expiresAt: new Date(Date.now() + 60000), // 1 minute
      }
    } catch (error) {
      console.log("[WhatsApp Web] QR code fetch failed:", error)
      return {
        qrCode: null,
        expiresAt: new Date(),
      }
    }
  }
}
