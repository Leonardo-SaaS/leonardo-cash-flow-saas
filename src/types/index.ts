export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  type: TransactionType
}

export interface Transaction {
  id: string
  type: TransactionType
  categoryId: string
  amount: number
  date: string // ISO date string
  method: string
}
