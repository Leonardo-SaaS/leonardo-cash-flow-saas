import { Receivable } from '@/types'
import { stores } from '@/lib/mock-store'

export const getReceivables = async () => {
  return stores.receivables
    .getAll()
    .map((r) => ({
      ...r,
      expand: {
        client_id: stores.clients.getOne(r.client_id as string),
      },
    }))
    .sort((a, b) => new Date(b.due_date).getTime() - new Date(a.due_date).getTime())
}

export const createReceivable = async (data: Partial<Receivable>) => {
  return stores.receivables.create({ ...data, status: data.status || 'Pendente' })
}

export const updateReceivable = async (id: string, data: Partial<Receivable>) => {
  return stores.receivables.update(id, data)
}

export const deleteReceivable = async (id: string) => {
  return stores.receivables.delete(id)
}
