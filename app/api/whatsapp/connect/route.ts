import { type NextRequest, NextResponse } from "next/server"
import { WhatsAppSessionManager } from "@/lib/whatsapp/session-manager"
import { isMockMode } from "@/lib/config/whatsapp-config"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json()

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    console.log("-> Initiating WhatsApp connection for user:", userId)

    if (isMockMode()) {
      // Mock mode for v0 preview
      console.log("-> Running in MOCK mode - simulating connection")
      const session = await WhatsAppSessionManager.createMockSession(userId)

      return NextResponse.json({
        success: true,
        status: "connecting",
        message: "Mock connection initiated (v0 preview mode)",
        mode: "mock",
      })
    }

    // Real mode for VPS deployment
    const session = await WhatsAppSessionManager.getOrCreateSession(userId)

    if (!session.client.pupBrowser) {
      console.log("-> Initializing WhatsApp client...")
      await session.client.initialize()
    }

    return NextResponse.json({
      success: true,
      status: session.isReady ? "connected" : "connecting",
      message: "Connection initiated",
      mode: "real",
    })
  } catch (error) {
    console.error("-> WhatsApp connect error:", error)
    return NextResponse.json(
      {
        error: "Failed to connect to WhatsApp",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
