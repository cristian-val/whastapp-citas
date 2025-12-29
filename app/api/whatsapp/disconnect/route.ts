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

    console.log("-> Disconnecting WhatsApp for user:", userId)

    if (isMockMode()) {
      WhatsAppSessionManager.destroyMockSession(userId)
    } else {
      await WhatsAppSessionManager.destroySession(userId)
    }

    return NextResponse.json({
      success: true,
      message: "Disconnected successfully",
    })
  } catch (error) {
    console.error("-> WhatsApp disconnect error:", error)
    return NextResponse.json(
      {
        error: "Failed to disconnect from WhatsApp",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
