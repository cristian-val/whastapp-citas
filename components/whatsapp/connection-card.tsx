"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Smartphone, QrCode, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import type { WhatsAppConnectionStatus } from "@/lib/types/models"

interface ConnectionCardProps {
  status: WhatsAppConnectionStatus
  phoneNumber?: string
  onConnect: () => void
  onDisconnect: () => void
  loading?: boolean
}

export function ConnectionCard({ status, phoneNumber, onConnect, onDisconnect, loading = false }: ConnectionCardProps) {
  const getStatusBadge = () => {
    switch (status) {
      case "connected":
        return (
          <Badge variant="default" className="bg-green-500 text-white">
            <CheckCircle2 className="size-3 mr-1" />
            Connected
          </Badge>
        )
      case "connecting":
        return (
          <Badge variant="secondary">
            <Loader2 className="size-3 mr-1 animate-spin" />
            Connecting...
          </Badge>
        )
      case "disconnected":
        return (
          <Badge variant="outline">
            <XCircle className="size-3 mr-1" />
            Disconnected
          </Badge>
        )
      case "error":
        return (
          <Badge variant="destructive">
            <XCircle className="size-3 mr-1" />
            Error
          </Badge>
        )
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
              <Smartphone className="size-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <CardTitle className="text-lg">WhatsApp Connection</CardTitle>
              <CardDescription>Connect your WhatsApp to send automatic notifications</CardDescription>
            </div>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {phoneNumber && status === "connected" && (
          <div className="p-3 rounded-lg bg-muted">
            <p className="text-sm text-muted-foreground">Connected Number</p>
            <p className="font-medium">{phoneNumber}</p>
          </div>
        )}

        {status === "disconnected" && (
          <div className="space-y-3">
            <div className="p-4 rounded-lg border border-dashed space-y-2">
              <div className="flex items-center gap-2">
                <QrCode className="size-4 text-muted-foreground" />
                <p className="text-sm font-medium">How to connect</p>
              </div>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Click the "Connect WhatsApp" button below</li>
                <li>Open WhatsApp on your phone</li>
                <li>Go to Settings → Linked Devices → Link a Device</li>
                <li>Scan the QR code that appears</li>
              </ol>
            </div>

            <Button onClick={onConnect} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <QrCode className="size-4 mr-2" />
                  Connect WhatsApp
                </>
              )}
            </Button>
          </div>
        )}

        {status === "connected" && (
          <Button variant="outline" onClick={onDisconnect} disabled={loading} className="w-full bg-transparent">
            Disconnect WhatsApp
          </Button>
        )}

        {status === "error" && (
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">Connection failed. Please try again.</p>
            </div>
            <Button onClick={onConnect} disabled={loading} className="w-full">
              Retry Connection
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
