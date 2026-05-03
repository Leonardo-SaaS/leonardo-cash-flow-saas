import { Category } from '@/types'
import { stores } from '@/lib/mock-store'

export const getCategories = async () => {
  return stores.categories
    .getAll()
    .sort((a, b) => new Date(a.created).getTime() - new Date(b.created).getTime())
}

export const createCategory = async (data: Partial<Category>) => {
  return stores.categories.create(data)
}

export const updateCategory = async (id: string, data: Partial<Category>) => {
  return stores.categories.update(id, data)
}

export const deleteCategory = async (id: string) => {
  return stores.categories.delete(id)
}
