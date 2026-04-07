import pb from '@/lib/pocketbase/client'
import { Transaction } from '@/types'

export const getTransactions = async () => {
  return pb.collection('transactions').getFullList<Transaction>({ sort: '-date' })
}

export const createTransaction = async (data: Partial<Transaction>) => {
  return pb
    .collection('transactions')
    .create<Transaction>({ ...data, user_id: pb.authStore.record?.id })
}

export const deleteTransaction = async (id: string) => {
  return pb.collection('transactions').delete(id)
}
