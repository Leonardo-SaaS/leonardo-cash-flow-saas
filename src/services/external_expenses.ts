import { ExternalExpense } from '@/types'
import { stores } from '@/lib/mock-store'

export const getExternalExpenses = async (): Promise<ExternalExpense[]> => {
  return stores.external_expenses
    .getAll()
    .sort((a, b) => new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime())
}

export const createExternalExpense = async (
  data: Partial<ExternalExpense>,
): Promise<ExternalExpense> => {
  return stores.external_expenses.create(data as any)
}

export const deleteExternalExpense = async (id: string): Promise<void> => {
  stores.external_expenses.delete(id)
}
