import { type NextRequest, NextResponse } from "next/server"
import { WhatsAppSessionManager } from "@/lib/whatsapp/session-manager"
import { isMockMode } from "@/lib/config/whatsapp-config"
import QRCode from "qrcode"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    if (isMockMode()) {
      // Mock mode
      const mockSession = WhatsAppSessionManager.getMockSession(userId)

      if (!mockSession) {
        return NextResponse.json({
          isConnected: false,
          status: "disconnected",
          qrCode: null,
          mode: "mock",
        })
      }

      // Generate mock QR code
      let qrCodeImage: string | null = null
      if (mockSession.qrCode && !mockSession.isReady) {
        qrCodeImage = await QRCode.toDataURL(mockSession.qrCode)
      }

      return NextResponse.json({
        isConnected: mockSession.isReady,
        status: mockSession.isReady ? "connected" : mockSession.qrCode ? "connecting" : "disconnected",
        qrCode: qrCodeImage,
        phoneNumber: mockSession.phoneNumber,
        mode: "mock",
      })
    }

    // Real mode
    const session = WhatsAppSessionManager.getSession(userId)

    if (!session) {
      return NextResponse.json({
        isConnected: false,
        status: "disconnected",
        qrCode: null,
        mode: "real",
      })
    }

    let qrCodeImage: string | null = null
    if (session.qrCode && !session.isReady) {
      qrCodeImage = await QRCode.toDataURL(session.qrCode)
    }

    let phoneNumber: string | null = null
    if (session.isReady && session.client) {
      try {
        const info = await session.client.info
        phoneNumber = info?.wid?.user ? `+${info.wid.user}` : null
        session.phoneNumber = phoneNumber
      } catch (error) {
        console.error("-> Failed to get phone number:", error)
      }
    }

    return NextResponse.json({
      isConnected: session.isReady,
      status: session.isReady ? "connected" : session.qrCode ? "connecting" : "disconnected",
      qrCode: qrCodeImage,
      phoneNumber: phoneNumber || session.phoneNumber,
      mode: "real",
    })
  } catch (error) {
    console.error("-> WhatsApp status error:", error)
    return NextResponse.json(
      {
        error: "Failed to get WhatsApp status",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
