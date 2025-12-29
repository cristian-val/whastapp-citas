"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/contexts/auth-context"
import { ClientService } from "@/lib/services/client-service"
import { ClientList } from "@/components/clients/client-list"
import { ClientDialog } from "@/components/clients/client-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search } from "lucide-react"
import type { Client } from "@/lib/types/models"

export default function ClientsPage() {
  const { user } = useAuth()
  const [clients, setClients] = useState<Client[]>([])
  const [filteredClients, setFilteredClients] = useState<Client[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  const clientService = new ClientService()

  const loadClients = async () => {
    if (!user) return

    setLoading(true)
    try {
      const data = await clientService.getClients(user.id)
      setClients(data)
      setFilteredClients(data)
    } catch (error) {
      console.error("Failed to load clients:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClients()
  }, [user])

  useEffect(() => {
    if (searchTerm) {
      const filtered = clients.filter(
        (client) =>
          client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.phoneNumber.includes(searchTerm) ||
          client.email?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredClients(filtered)
    } else {
      setFilteredClients(clients)
    }
  }, [searchTerm, clients])

  const handleSave = async (data: Partial<Client>) => {
    if (!user) return

    if (selectedClient) {
      await clientService.updateClient(selectedClient.id, data)
    } else {
      await clientService.createClient({
        ...data,
        userId: user.id,
      } as Omit<Client, "id" | "createdAt" | "updatedAt" | "totalAppointments">)
    }

    await loadClients()
    setSelectedClient(null)
  }

  const handleEdit = (client: Client) => {
    setSelectedClient(client)
    setDialogOpen(true)
  }

  const handleDelete = async (clientId: string) => {
    await clientService.deleteClient(clientId)
    await loadClients()
  }

  const handleAddNew = () => {
    setSelectedClient(null)
    setDialogOpen(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-3">
          <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading clients...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground">Manage your client database</p>
        </div>
        <Button onClick={handleAddNew}>
          <Plus className="size-4 mr-2" />
          Add Client
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="text-sm text-muted-foreground">
          {filteredClients.length} {filteredClients.length === 1 ? "client" : "clients"}
        </div>
      </div>

      <ClientList clients={filteredClients} onEdit={handleEdit} onDelete={handleDelete} />

      <ClientDialog open={dialogOpen} onOpenChange={setDialogOpen} client={selectedClient} onSave={handleSave} />
    </div>
  )
}
