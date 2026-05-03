import { ExternalEntry } from '@/types'
import { stores } from '@/lib/mock-store'

export const getExternalEntries = async () => {
  return stores.external_entries
    .getAll()
    .sort((a, b) => new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime())
}

export const createExternalEntry = async (data: Partial<ExternalEntry>) => {
  return stores.external_entries.create(data)
}

export const deleteExternalEntry = async (id: string) => {
  return stores.external_entries.delete(id)
}
