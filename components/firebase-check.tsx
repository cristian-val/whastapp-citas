"use client"

import { useEffect, useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

export function FirebaseCheck() {
  const [configError, setConfigError] = useState<string | null>(null)

  useEffect(() => {
    // Check if Firebase environment variables are set
    const requiredVars = [
      "NEXT_PUBLIC_FIREBASE_API_KEY",
      "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
      "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
      "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
      "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
      "NEXT_PUBLIC_FIREBASE_APP_ID",
    ]

    const missingVars = requiredVars.filter((varName) => {
      const value = process.env[varName]
      console.log(`🔍 Checking ${varName}:`, value ? '✅ Found' : '❌ Missing')
      return !value || value === ""
    })

    if (missingVars.length > 0) {
      setConfigError(
        `Missing Firebase configuration. Please add the following environment variables in the Vars section: ${missingVars.join(", ")}`,
      )
    }
  }, [])

  if (!configError) return null

  return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Alert className="max-w-lg border-red-500 bg-red-50 dark:bg-red-950">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertTitle className="text-red-900 dark:text-red-100">Firebase Configuration Required</AlertTitle>
        <AlertDescription className="mt-2 text-sm text-red-800 dark:text-red-200">
          {configError}
          <div className="mt-4 rounded border border-red-300 bg-red-100 p-3 dark:border-red-800 dark:bg-red-900">
            <p className="mb-2 font-semibold">How to fix:</p>
            <ol className="list-inside list-decimal space-y-1 text-xs">
              <li>Click on the sidebar in the chat</li>
              <li>Go to "Vars" section</li>
              <li>Add your Firebase configuration values</li>
              <li>Get these values from your Firebase Console → Project Settings</li>
            </ol>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  )
}
