import pb from '@/lib/pocketbase/client'
import { ExternalExpense } from '@/types'

export const getExternalExpenses = async (): Promise<ExternalExpense[]> => {
  return await pb.collection('external_expenses').getFullList({
    sort: '-entry_date',
  })
}

export const createExternalExpense = async (
  data: Partial<ExternalExpense>,
): Promise<ExternalExpense> => {
  return await pb.collection('external_expenses').create(data)
}

export const deleteExternalExpense = async (id: string): Promise<void> => {
  await pb.collection('external_expenses').delete(id)
}
