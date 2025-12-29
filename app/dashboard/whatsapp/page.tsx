"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/contexts/auth-context"
import { ConnectionCard } from "@/components/whatsapp/connection-card"
import { QRCodeDialog } from "@/components/whatsapp/qr-code-dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare, Clock, CheckCheck, AlertCircle, Info } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import type { WhatsAppConnectionStatus } from "@/lib/types/models"
import { WhatsAppProviderFactory } from "@/lib/services/whatsapp/factory"

export default function WhatsAppPage() {
  const { user } = useAuth()
  const [connectionStatus, setConnectionStatus] = useState<WhatsAppConnectionStatus>("disconnected")
  const [phoneNumber, setPhoneNumber] = useState<string>()
  const [qrDialogOpen, setQrDialogOpen] = useState(false)
  const [qrCode, setQrCode] = useState<string>()
  const [loading, setLoading] = useState(false)
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null)
  const [mode, setMode] = useState<"mock" | "real" | null>(null)

  const provider = WhatsAppProviderFactory.getDefaultProvider()

  const stats = {
    messagesSent: 45,
    messagesDelivered: 42,
    messagesFailed: 3,
    pendingMessages: 2,
  }

  useEffect(() => {
    checkConnectionStatus()
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval)
      }
    }
  }, [user])

  const checkConnectionStatus = async () => {
    if (!user) return

    try {
      console.log("-> Checking WhatsApp connection status")
      const response = await fetch(`/api/whatsapp/status?userId=${user.id}`)
      const data = await response.json()

      console.log("-> Status response:", data)

      if (data.mode) {
        setMode(data.mode)
      }

      if (data.error) {
        console.log("[WhatsApp Web] Status response has error:", data.error)
        setConnectionStatus("error")
        return
      }

      setConnectionStatus(data.isConnected ? "connected" : "disconnected")
      if (data.phoneNumber) {
        setPhoneNumber(data.phoneNumber)
      }
    } catch (error) {
      console.log("[WhatsApp Web] Status fetch exception:", error)
      setConnectionStatus("error")
    }
  }

  const pollConnectionStatus = async () => {
    if (!user) return

    try {
      console.log("-> Polling for QR code and connection status")
      const response = await fetch(`/api/whatsapp/status?userId=${user.id}`)
      const data = await response.json()

      console.log("-> Poll response:", data)

      if (data.mode) {
        setMode(data.mode)
      }

      if (data.qrCode) {
        setQrCode(data.qrCode)
        setConnectionStatus("connecting")
      }

      if (data.isConnected) {
        setConnectionStatus("connected")
        setPhoneNumber(data.phoneNumber)
        setQrDialogOpen(false)
        setLoading(false)

        if (pollingInterval) {
          clearInterval(pollingInterval)
          setPollingInterval(null)
        }
      }
    } catch (error) {
      console.log("[WhatsApp Web] QR polling exception:", error)
    }
  }

  const handleConnect = async () => {
    if (!user) return

    setLoading(true)
    setConnectionStatus("connecting")
    setQrDialogOpen(true)

    try {
      console.log("-> Initiating WhatsApp connection")
      const response = await fetch("/api/whatsapp/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      })

      const data = await response.json()
      console.log("-> Connect response:", data)

      if (data.mode) {
        setMode(data.mode)
      }

      if (data.error) {
        console.log("[WhatsApp Web] Connection response has error:", data.error)
        setConnectionStatus("error")
        setLoading(false)
        setQrDialogOpen(false)
        return
      }

      const interval = setInterval(pollConnectionStatus, 2000)
      setPollingInterval(interval)

      await pollConnectionStatus()

      setTimeout(() => {
        if (pollingInterval) {
          clearInterval(pollingInterval)
          setPollingInterval(null)
        }
        if (connectionStatus !== "connected") {
          setConnectionStatus("error")
          setLoading(false)
          setQrDialogOpen(false)
        }
      }, 120000)
    } catch (error) {
      console.log("[WhatsApp Web] Connection exception:", error)
      setConnectionStatus("error")
      setLoading(false)
      setQrDialogOpen(false)
    }
  }

  const handleDisconnect = async () => {
    if (!user) return

    setLoading(true)
    try {
      if (pollingInterval) {
        clearInterval(pollingInterval)
        setPollingInterval(null)
      }

      await provider.disconnect(user.id)
      setConnectionStatus("disconnected")
      setPhoneNumber(undefined)
      setQrCode(undefined)
    } catch (error) {
      console.log("Failed to disconnect:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">WhatsApp Integration</h1>
        <p className="text-muted-foreground">Connect and manage your WhatsApp messaging</p>
      </div>

      {mode === "mock" && (
        <Alert>
          <Info className="size-4" />
          <AlertTitle>Demo Mode Active</AlertTitle>
          <AlertDescription>
            You're running in demo mode. WhatsApp messages are simulated. For production deployment with real WhatsApp
            connectivity, see the WHATSAPP_SETUP.md guide.
          </AlertDescription>
        </Alert>
      )}

      <ConnectionCard
        status={connectionStatus}
        phoneNumber={phoneNumber}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        loading={loading}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Messages Sent</CardTitle>
            <MessageSquare className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.messagesSent}</div>
            <p className="text-xs text-muted-foreground">Total messages sent</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
            <CheckCheck className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.messagesDelivered}</div>
            <p className="text-xs text-muted-foreground">Successfully delivered</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <AlertCircle className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.messagesFailed}</div>
            <p className="text-xs text-muted-foreground">Failed to send</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingMessages}</div>
            <p className="text-xs text-muted-foreground">Scheduled messages</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Message Templates</CardTitle>
          <CardDescription>Automatic messages sent to clients</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-lg border">
            <h4 className="font-medium mb-2">Confirmation</h4>
            <p className="text-sm text-muted-foreground">
              Sent immediately after booking: "Hi [Name]! Your appointment for [Service] is confirmed for [Date] at
              [Time]. See you then!"
            </p>
          </div>

          <div className="p-4 rounded-lg border">
            <h4 className="font-medium mb-2">24-Hour Reminder</h4>
            <p className="text-sm text-muted-foreground">
              Sent 24 hours before: "Hi [Name]! Reminder: You have an appointment for [Service] tomorrow at [Time].
              Looking forward to seeing you!"
            </p>
          </div>

          <div className="p-4 rounded-lg border">
            <h4 className="font-medium mb-2">1-Hour Reminder</h4>
            <p className="text-sm text-muted-foreground">
              Sent 1 hour before: "Hi [Name]! Your appointment for [Service] is in 1 hour at [Time]. See you soon!"
            </p>
          </div>

          <div className="p-4 rounded-lg border">
            <h4 className="font-medium mb-2">Follow-up</h4>
            <p className="text-sm text-muted-foreground">
              Sent after completion: "Hi [Name]! Thank you for visiting us. We hope you had a great experience. Feel
              free to book your next appointment anytime!"
            </p>
          </div>
        </CardContent>
      </Card>

      <QRCodeDialog open={qrDialogOpen} onOpenChange={setQrDialogOpen} qrCode={qrCode} loading={loading} />
    </div>
  )
}
