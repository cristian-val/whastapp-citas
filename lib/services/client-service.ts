import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  orderBy,
} from "firebase/firestore"
import { db } from "../firebase/config"
import { COLLECTIONS, convertTimestamps } from "../firebase/collections"
import type { Client } from "../types/models"

export class ClientService {
  // Get all clients for a user
  async getClients(userId: string): Promise<Client[]> {
    const q = query(collection(db, COLLECTIONS.CLIENTS), where("userId", "==", userId), orderBy("name", "asc"))

    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...convertTimestamps(doc.data()),
    })) as Client[]
  }

  // Create a new client
  async createClient(data: Omit<Client, "id" | "createdAt" | "updatedAt" | "totalAppointments">): Promise<string> {
    const docRef = await addDoc(collection(db, COLLECTIONS.CLIENTS), {
      ...data,
      totalAppointments: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    })
    return docRef.id
  }

  // Update a client
  async updateClient(clientId: string, data: Partial<Client>): Promise<void> {
    const clientRef = doc(db, COLLECTIONS.CLIENTS, clientId)
    await updateDoc(clientRef, {
      ...data,
      updatedAt: Timestamp.now(),
    })
  }

  // Delete a client
  async deleteClient(clientId: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTIONS.CLIENTS, clientId))
  }

  // Search clients
  async searchClients(userId: string, searchTerm: string): Promise<Client[]> {
    const allClients = await this.getClients(userId)
    const lowerSearch = searchTerm.toLowerCase()

    return allClients.filter(
      (client) =>
        client.name.toLowerCase().includes(lowerSearch) ||
        client.phoneNumber.includes(searchTerm) ||
        client.email?.toLowerCase().includes(lowerSearch),
    )
  }

  // Increment appointment count
  async incrementAppointmentCount(clientId: string): Promise<void> {
    const clientRef = doc(db, COLLECTIONS.CLIENTS, clientId)
    const clientDoc = await getDocs(query(collection(db, COLLECTIONS.CLIENTS), where("__name__", "==", clientId)))

    if (!clientDoc.empty) {
      const currentCount = clientDoc.docs[0].data().totalAppointments || 0
      await updateDoc(clientRef, {
        totalAppointments: currentCount + 1,
        lastAppointmentDate: Timestamp.now(),
        updatedAt: Timestamp.now(),
      })
    }
  }
}
