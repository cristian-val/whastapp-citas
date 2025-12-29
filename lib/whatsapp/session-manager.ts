import { Client, LocalAuth } from "whatsapp-web.js"
import { whatsappConfig } from "@/lib/config/whatsapp-config"

interface SessionData {
  client: Client
  qrCode: string | null
  isReady: boolean
  phoneNumber: string | null
  userId: string
  lastActivity: Date
}

interface MockSessionData {
  qrCode: string | null
  isReady: boolean
  phoneNumber: string | null
  userId: string
  lastActivity: Date
  messages: Array<{ to: string; message: string; timestamp: Date }>
}

// In-memory session storage (use Redis in production)
const sessions = new Map<string, SessionData>()
const mockSessions = new Map<string, MockSessionData>()

export class WhatsAppSessionManager {
  // ========== MOCK MODE METHODS ==========

  static async createMockSession(userId: string): Promise<MockSessionData> {
    let mockSession = mockSessions.get(userId)

    if (mockSession) {
      mockSession.lastActivity = new Date()
      return mockSession
    }

    // Create mock session
    mockSession = {
      qrCode: `mock-qr-code-${userId}-${Date.now()}`,
      isReady: false,
      phoneNumber: null,
      userId,
      lastActivity: new Date(),
      messages: [],
    }

    mockSessions.set(userId, mockSession)

    // Simulate QR code display for 3 seconds
    setTimeout(() => {
      const session = mockSessions.get(userId)
      if (session && !session.isReady) {
        session.isReady = true
        session.qrCode = null
        session.phoneNumber = whatsappConfig.mockSettings.mockPhoneNumber
        console.log("-> Mock session connected for user:", userId)
      }
    }, whatsappConfig.mockSettings.simulateConnectionDelay)

    return mockSession
  }

  static getMockSession(userId: string): MockSessionData | undefined {
    return mockSessions.get(userId)
  }

  static destroyMockSession(userId: string): void {
    mockSessions.delete(userId)
    console.log("-> Mock session destroyed for user:", userId)
  }

  static async sendMockMessage(userId: string, to: string, message: string): Promise<boolean> {
    const session = mockSessions.get(userId)
    if (!session?.isReady) {
      throw new Error("WhatsApp not connected")
    }

    session.messages.push({
      to,
      message,
      timestamp: new Date(),
    })

    console.log("-> Mock message sent to:", to, "Message:", message)
    return true
  }

  // ========== REAL MODE METHODS ==========

  static async getOrCreateSession(userId: string): Promise<SessionData> {
    let session = sessions.get(userId)

    if (session) {
      session.lastActivity = new Date()
      return session
    }

    // Create new client
    const client = new Client({
      authStrategy: new LocalAuth({ clientId: userId }),
      puppeteer: {
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--no-first-run",
          "--no-zygote",
          "--disable-gpu",
        ],
      },
    })

    session = {
      client,
      qrCode: null,
      isReady: false,
      phoneNumber: null,
      userId,
      lastActivity: new Date(),
    }

    // Setup event handlers
    client.on("qr", (qr) => {
      console.log("-> QR Code generated for user:", userId)
      if (session) {
        session.qrCode = qr
      }
    })

    client.on("ready", () => {
      console.log("-> WhatsApp client ready for user:", userId)
      if (session) {
        session.isReady = true
        session.qrCode = null
      }
    })

    client.on("authenticated", () => {
      console.log("-> WhatsApp authenticated for user:", userId)
    })

    client.on("auth_failure", (msg) => {
      console.error("-> WhatsApp auth failure for user:", userId, msg)
      if (session) {
        session.isReady = false
        session.qrCode = null
      }
    })

    client.on("disconnected", (reason) => {
      console.log("-> WhatsApp disconnected for user:", userId, reason)
      if (session) {
        session.isReady = false
        session.phoneNumber = null
      }
    })

    sessions.set(userId, session)
    return session
  }

  static getSession(userId: string): SessionData | undefined {
    return sessions.get(userId)
  }

  static async destroySession(userId: string): Promise<void> {
    const session = sessions.get(userId)
    if (session?.client) {
      await session.client.destroy()
      sessions.delete(userId)
      console.log("-> WhatsApp session destroyed for user:", userId)
    }
  }

  static async sendMessage(userId: string, to: string, message: string): Promise<boolean> {
    const session = sessions.get(userId)
    if (!session?.isReady) {
      throw new Error("WhatsApp not connected")
    }

    try {
      // Format phone number (remove + and add @c.us)
      const chatId = to.replace(/\D/g, "") + "@c.us"
      await session.client.sendMessage(chatId, message)
      console.log("-> Message sent to:", to)
      return true
    } catch (error) {
      console.error("-> Failed to send message:", error)
      throw error
    }
  }

  // Cleanup inactive sessions (call periodically)
  static cleanupInactiveSessions(maxAgeMinutes = 60): void {
    const now = new Date()
    for (const [userId, session] of sessions.entries()) {
      const ageMinutes = (now.getTime() - session.lastActivity.getTime()) / 1000 / 60
      if (ageMinutes > maxAgeMinutes && !session.isReady) {
        this.destroySession(userId)
      }
    }
  }
}
