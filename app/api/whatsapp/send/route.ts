import { type NextRequest, NextResponse } from "next/server"
import { WhatsAppSessionManager } from "@/lib/whatsapp/session-manager"
import { isMockMode } from "@/lib/config/whatsapp-config"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const { userId, to, message } = await request.json()

    if (!userId || !to || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    console.log("-> Sending WhatsApp message from user:", userId, "to:", to)

    if (isMockMode()) {
      await WhatsAppSessionManager.sendMockMessage(userId, to, message)
    } else {
      await WhatsAppSessionManager.sendMessage(userId, to, message)
    }

    return NextResponse.json({
      success: true,
      messageId: `msg_${Date.now()}`,
      status: "sent",
      sentAt: new Date().toISOString(),
      mode: isMockMode() ? "mock" : "real",
    })
  } catch (error) {
    console.error("-> WhatsApp send error:", error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to send message",
      },
      { status: 500 },
    )
  }
}
