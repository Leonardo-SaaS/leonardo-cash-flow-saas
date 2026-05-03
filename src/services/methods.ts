import { Method } from '@/types'
import { stores } from '@/lib/mock-store'

export const getMethods = async () => {
  return stores.methods.getAll().sort((a, b) => a.name.localeCompare(b.name))
}

export const createMethod = async (data: Partial<Method>) => {
  return stores.methods.create(data)
}

export const updateMethod = async (id: string, data: Partial<Method>) => {
  return stores.methods.update(id, data)
}

export const deleteMethod = async (id: string) => {
  return stores.methods.delete(id)
}
