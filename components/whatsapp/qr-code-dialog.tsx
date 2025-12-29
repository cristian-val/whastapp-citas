"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"
import Image from "next/image"

interface QRCodeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  qrCode?: string
  loading?: boolean
}

export function QRCodeDialog({ open, onOpenChange, qrCode, loading = false }: QRCodeDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Scan QR Code</DialogTitle>
          <DialogDescription>Open WhatsApp on your phone and scan this QR code to connect</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center space-y-3">
                <Loader2 className="size-8 animate-spin mx-auto text-primary" />
                <p className="text-sm text-muted-foreground">Generating QR code...</p>
              </div>
            </div>
          ) : qrCode ? (
            <>
              <div className="flex justify-center p-6 bg-muted rounded-lg">
                <div className="size-64 bg-white p-4 rounded-lg">
                  <Image
                    src={qrCode || "/placeholder.svg"}
                    alt="WhatsApp QR Code"
                    width={256}
                    height={256}
                    className="size-full"
                  />
                </div>
              </div>

              <Alert>
                <AlertDescription>
                  <ol className="text-sm space-y-1.5 list-decimal list-inside">
                    <li>Open WhatsApp on your phone</li>
                    <li>Tap Menu or Settings and select Linked Devices</li>
                    <li>Tap "Link a Device"</li>
                    <li>Point your phone at this screen to scan the code</li>
                  </ol>
                </AlertDescription>
              </Alert>
            </>
          ) : (
            <div className="text-center py-12 text-sm text-muted-foreground">Failed to generate QR code</div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
