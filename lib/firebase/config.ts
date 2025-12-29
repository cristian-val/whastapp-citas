import { initializeApp, getApps, getApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
}

// Validate that all required config values are present
const validateFirebaseConfig = () => {
  const requiredFields = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"] as const

  const missingFields = requiredFields.filter((field) => !firebaseConfig[field] || firebaseConfig[field] === "")

  if (missingFields.length > 0) {
    console.error("-> Missing Firebase configuration fields:", missingFields)
    throw new Error(
      `Firebase configuration incomplete. Missing: ${missingFields.join(", ")}. ` +
        `Please add these environment variables in the Vars section.`,
    )
  }
}

// Initialize Firebase with validation
let app, auth, db

try {
  validateFirebaseConfig()
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()
  auth = getAuth(app)
  db = getFirestore(app)
} catch (error) {
  console.error("-> Firebase initialization error:", error)
  // Create dummy exports to prevent import errors
  app = null as any
  auth = null as any
  db = null as any
}

export { app, auth, db, firebaseConfig }
