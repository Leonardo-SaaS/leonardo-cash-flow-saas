import { stores } from '@/lib/mock-store'

export const getTransactions = async () => {
  return stores.transactions
    .getAll()
    .map((t) => ({
      ...t,
      expand: {
        categoryId: stores.categories.getOne(t.categoryId as string),
      },
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export const createTransaction = async (data: any) => stores.transactions.create(data)
