import { Client } from '@/types'
import { stores } from '@/lib/mock-store'

export const getClients = async () => {
  return stores.clients.getAll().sort((a, b) => a.name.localeCompare(b.name))
}

export const createClient = async (data: Partial<Client>) => {
  return stores.clients.create(data)
}
