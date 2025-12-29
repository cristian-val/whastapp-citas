import type {
  WhatsAppProvider,
  ConnectionResult,
  ConnectionStatus,
  SendMessageParams,
  SendMessageResult,
} from "./types"

export class WhatsAppCloudProvider implements WhatsAppProvider {
  private apiKey: string
  private phoneNumberId: string
  private apiUrl = "https://graph.facebook.com/v18.0"

  constructor(apiKey: string, phoneNumberId: string) {
    this.apiKey = apiKey
    this.phoneNumberId = phoneNumberId
  }

  async connect(userId: string): Promise<ConnectionResult> {
    // WhatsApp Cloud API doesn't need explicit connection
    // Just verify credentials are valid
    try {
      const response = await fetch(`${this.apiUrl}/${this.phoneNumberId}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        return {
          success: true,
          status: "connected",
          phoneNumber: data.display_phone_number,
        }
      }

      return {
        success: false,
        status: "error",
        error: "Invalid credentials",
      }
    } catch (error) {
      return {
        success: false,
        status: "error",
        error: error instanceof Error ? error.message : "Connection failed",
      }
    }
  }

  async disconnect(userId: string): Promise<void> {
    // No-op for Cloud API
    console.log(`[WhatsApp Cloud] Disconnect called for user: ${userId}`)
  }

  async getConnectionStatus(userId: string): Promise<ConnectionStatus> {
    // For Cloud API, always connected if credentials are valid
    return {
      isConnected: true,
      lastSeen: new Date(),
    }
  }

  async refreshConnection(userId: string): Promise<void> {
    // No-op for Cloud API
  }

  async sendMessage(params: SendMessageParams): Promise<SendMessageResult> {
    try {
      const response = await fetch(`${this.apiUrl}/${this.phoneNumberId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: params.to,
          type: "text",
          text: {
            body: params.message,
          },
        }),
      })

      const data = await response.json()

      if (response.ok) {
        return {
          success: true,
          messageId: data.messages[0].id,
          status: "sent",
          sentAt: new Date(),
        }
      }

      return {
        success: false,
        status: "failed",
        error: data.error?.message || "Send failed",
      }
    } catch (error) {
      return {
        success: false,
        status: "failed",
        error: error instanceof Error ? error.message : "Send failed",
      }
    }
  }
}
