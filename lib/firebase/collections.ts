import {
  collection,
  type CollectionReference,
  type DocumentData,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore"
import { db } from "./config"
import type { User, Client, Appointment, MessageQueue, WhatsAppConnection, BusinessStats } from "../types/models"

// Collection names
export const COLLECTIONS = {
  USERS: "users",
  CLIENTS: "clients",
  APPOINTMENTS: "appointments",
  MESSAGES: "message_queue",
  WHATSAPP_CONNECTIONS: "whatsapp_connections",
  STATS: "business_stats",
} as const

// Helper to convert Firestore timestamps to Date objects
export const convertTimestamps = <T extends DocumentData>(data: T): T => {
  const converted = { ...data }
  Object.keys(converted).forEach((key) => {
    if (converted[key] instanceof Timestamp) {
      converted[key] = converted[key].toDate()
    }
  })
  return converted
}

// Collection references with type safety
export const getUsersCollection = () => collection(db, COLLECTIONS.USERS) as CollectionReference<User>

export const getClientsCollection = () => collection(db, COLLECTIONS.CLIENTS) as CollectionReference<Client>

export const getAppointmentsCollection = () =>
  collection(db, COLLECTIONS.APPOINTMENTS) as CollectionReference<Appointment>

export const getMessagesCollection = () => collection(db, COLLECTIONS.MESSAGES) as CollectionReference<MessageQueue>

export const getWhatsAppConnectionsCollection = () =>
  collection(db, COLLECTIONS.WHATSAPP_CONNECTIONS) as CollectionReference<WhatsAppConnection>

export const getStatsCollection = () => collection(db, COLLECTIONS.STATS) as CollectionReference<BusinessStats>

// Generic CRUD operations
export const createDocument = async <T extends DocumentData>(
  collectionName: string,
  data: Omit<T, "id">,
): Promise<string> => {
  const docRef = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export const updateDocument = async (
  collectionName: string,
  docId: string,
  data: Partial<DocumentData>,
): Promise<void> => {
  const docRef = doc(db, collectionName, docId)
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export const deleteDocument = async (collectionName: string, docId: string): Promise<void> => {
  const docRef = doc(db, collectionName, docId)
  await deleteDoc(docRef)
}

export const getDocument = async <T extends DocumentData>(collectionName: string, docId: string): Promise<T | null> => {
  const docRef = doc(db, collectionName, docId)
  const docSnap = await getDoc(docRef)

  if (docSnap.exists()) {
    return convertTimestamps({ id: docSnap.id, ...docSnap.data() } as T)
  }
  return null
}
